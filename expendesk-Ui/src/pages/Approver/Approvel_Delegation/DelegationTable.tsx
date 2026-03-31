import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import dayjs from "dayjs";
import { GetDelegationDetails } from '../../../server/api/getAllDelegation';
import { authService } from '../../../services/api';
import EmptyDelegationState from './EmptyDelegationState';
import DelegationDataGrid from './DelegationDataGrid';
import CustomAlert from '../../../components/Alert/CustomAlert';
import DelegationDialog from './DelegationDialog';
import { GetAllEMployees } from '../../../server/api/getAllEmployees';


export interface Delegation {
  id: number;
  fromDate: string;
  toDate: string;
  delegatedTo: string;
  delegatedToId: number;
}

export interface EmployeeOption {
    label: string;
    value: number;
}

const DelegationTable: React.FC = () => {
  const [rows, setRows] = useState<Delegation[]>([]);
  const [nextId, setNextId] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [delegationDialogOpen, setDelegationDialogOpen] = useState(false);
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([]);

  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error" | "warning",
    message: "",
  });

  const handleAlert = (alertData: { open: boolean; type: "success" | "error" | "warning"; message: string }) => {
    setAlert(alertData);
  };

  const handleCloseAlert = () => {
    setAlert(prev => ({ ...prev, open: false }));
  };


  const fetchDelegations = async () => {
    setLoading(true);
    try {
      const response = await GetDelegationDetails(parseInt(authService.getEmployeeId() || "0", 10));
      const data = response?.data || [];

      if (data.length > 0) {
        const formatted: Delegation[] = data.map((item: any, index: number) => ({
          id: item.approval_delegation_id || index + 1,
          fromDate: dayjs(item.from_date).format('DD-MM-YYYY'),
          toDate: dayjs(item.to_date).format('DD-MM-YYYY'),
          delegatedTo: item.delegated_to_name || `Employee ${item.delegated_to_id}`,
          delegatedToId: item.delegated_to_id
        }));

        setRows(formatted);
        setNextId(formatted.length > 0 ? Math.max(...formatted.map(d => d.id)) + 1 : 1);
      } else {
        setRows([]);
        setNextId(1);
      }
    } catch (error) {
      console.error("Error loading delegations:", error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

    const fetchEmployees = async () => {
    try {
      const response = await GetAllEMployees();
      const data = response?.data || [];
      const options = data.map((emp: any) => ({
        label: emp.employee_name,
        value: emp.employee_id,
      }));
      setEmployeeOptions(options);
    } catch (error) {
      console.error("Error loading employees:", error);
    }
  };


  useEffect(() => {
    fetchDelegations();
     fetchEmployees();
  }, []);

 const handleAddDelegation = () => {
    console.log("Add Delegation Clicked");
    setDelegationDialogOpen(true); // Open the dialog
  };

  const handleDeleteDelegation = (id: number) => {
    // Only allow deletion if there's more than one row
    if (rows.length > 1) {
      setRows(rows.filter(row => row.id !== id));
    }
  };

   const handleCloseDialog = () => {
    setDelegationDialogOpen(false);
  };

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', py: 4 }}>
        <Typography>Loading delegations...</Typography>
      </Box>
    );
  }

  // Show empty state when no rows
  if (rows.length === 0) {
    return (
      <>
      <Box sx={{ width: '100%' }}>
        <EmptyDelegationState onAddDelegation={handleAddDelegation} />
      </Box>
      <DelegationDialog
          open={delegationDialogOpen}
          onClose={handleCloseDialog}
          employeeOptions={employeeOptions}
          onRefresh={fetchDelegations}
          onAlert={handleAlert}
        />
        </>
    );
  }

  // Show table with data when rows exist
  return (
    <>
      <Box sx={{ width: '100%' }}>
        <DelegationDataGrid
          rows={rows}
          onAddDelegation={handleAddDelegation}
          onDeleteDelegation={handleDeleteDelegation}
          onRefresh={fetchDelegations}
          onAlert={handleAlert}
          employeeOptions={employeeOptions}
        />
      </Box>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={handleCloseAlert}
      />
    </>
  );
};

export default DelegationTable;


