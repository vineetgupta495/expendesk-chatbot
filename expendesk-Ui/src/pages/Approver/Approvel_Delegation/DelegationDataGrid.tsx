import React, { useState, useEffect } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import DataGridTable from '../../../components/DataGridaTable/DataGridTable';
import DelegationDialog from './DelegationDialog';
import { GetAllEMployees } from '../../../server/api/getAllEmployees';
import { EmployeeOption } from './useDelegationHandler';
import CustomTooltip from '../../../components/ToolTip/ToolTip';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import DelegationDeleteConfirmationDialog from './DelegationDeleteConfirmationDialog';
import { PostDaligationDelete } from '../../../server/api/postDeleteDelegation';
import { authService } from '../../../services/api';

export interface Delegation {
  id: number;
  fromDate: string;
  toDate: string;
  delegatedTo: string;
  delegatedToId: number;
}

interface AlertData {
  open: boolean;
  type: "success" | "error" | "warning";
  message: string;
}

interface DelegationDataGridProps {
  rows: Delegation[];
  onAddDelegation: () => void;
  onDeleteDelegation: (id: number) => void;
  onRefresh?: () => void;
  onAlert?: (alertData: AlertData) => void;
  employeeOptions: EmployeeOption[];
}

const DelegationDataGrid: React.FC<DelegationDataGridProps> = ({
  rows,
  onAddDelegation,
  onDeleteDelegation,
  onRefresh,
  onAlert,
  employeeOptions
}) => {
  const [delegationDialogOpen, setDelegationDialogOpen] = useState(false);
  const [selectedDelegation, setSelectedDelegation] = useState<Delegation | null>(null);
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error" | "warning",
    message: "",
  });

  const [delegationToDelete, setDelegationToDelete] = useState<number | null>(null);

  const [deleteDelegationConfirmDialogOpen, setDeleteDelegationConfirmDialogOpen] = useState(false);

  const showAlert = (
    message: string,
    type: "success" | "error" | "warning" = "success"
  ) => {
    if (onAlert) {
      onAlert({ open: true, message, type });
    }
  };
  const handleOpenDialog = () => {
    setSelectedDelegation(null);
    setDelegationDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDelegationDialogOpen(false);
    setSelectedDelegation(null);
  };

  const handleEditDelegation = (id: number) => {
    const delegationToEdit = rows.find(row => row.id === id);
    if (delegationToEdit) {
      setSelectedDelegation(delegationToEdit);
      setDelegationDialogOpen(true);
    }
  };

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  const handleDeleteClick = (id: number) => {
    setDelegationToDelete(id);
    setDeleteDelegationConfirmDialogOpen(true);
  };

  const handleCloseConfirmDialog = () => {
    setDeleteDelegationConfirmDialogOpen(false);
    setDelegationToDelete(null);
  };

const handleConfirmDelete = async () => {
  if (delegationToDelete) {
    // Find the delegation row data
    const delegationRow = rows.find(row => row.id === delegationToDelete);

    const payload = {
      approval_delegation_id: delegationRow?.id,
      from_date: delegationRow?.fromDate,
      to_date: delegationRow?.toDate,
      delegated_to_id: delegationRow?.delegatedToId,
      delegated_by_id: authService.getEmployeeId() ? parseInt(authService.getEmployeeId() || "0", 10) : undefined
    };

    try {
      // Call the API to delete the delegation
      const response = await PostDaligationDelete(payload);
      console.log('Delete API Response:', response);

      // Check for status code 400 indicating business logic error
      if (response.status === 400) {
        // Show exact backend message if available
        showAlert(response.data.massage || "Failed to delete delegation.", "error");
      } else {
        // Call the parent's onDeleteDelegation callback
        onDeleteDelegation(delegationToDelete);

        // Refresh the data if callback exists
        if (onRefresh) {
          onRefresh();
        }

        // Show success message
        showAlert("Delegation deleted successfully!", "success");
      }
    } catch (error) {
      console.error('Error deleting delegation:', error);

      // Detect if error response includes status 400 and message
      const errorStatus = (error as any)?.response?.status || (error as any)?.status;
      const errorData = (error as any)?.response?.data || error;

      if (errorStatus === 400 && errorData?.massage) {
        showAlert(errorData.massage, "error");
      } else {
        showAlert("Failed to delete delegation.", "error");
      }
    } finally {
      // Reset state
      setDelegationToDelete(null);
      setDeleteDelegationConfirmDialogOpen(false);
    }
  }
};




  const delegationDetails = delegationToDelete
    ? rows.find(row => row.id === delegationToDelete)
    : null;

  const columns: GridColDef[] = [
    {
      field: 'fromDate',
      headerName: 'From Date',
      flex: 1,
      minWidth: 120
    },
    {
      field: 'toDate',
      headerName: 'To Date',
      flex: 1,
      minWidth: 120
    },
    {
      field: 'delegatedTo',
      headerName: 'Delegated To',
      flex: 1,
      minWidth: 150
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 120,
      cellClassName: 'actions',
      getActions: ({ id }) => {
        return [
          <CustomTooltip title="Edit Delegation" placement="top" key="edit">
            <GridActionsCellItem
              icon={<ModeEditIcon />}
              label="Edit"
              onClick={() => handleEditDelegation(Number(id))}
              color="primary"
            />
          </CustomTooltip>,
          <CustomTooltip title="Delete Delegation" placement="top" key="delete">
            <GridActionsCellItem
              icon={<DeleteIcon
                color='error' />}
              label="Delete"
              onClick={() => handleDeleteClick(Number(id))}
            />
          </CustomTooltip>
        ];
      },
    },
  ];

  return (
    <>
      <Box sx={{ width: '100%', position: 'relative' }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          mb: 2
        }}>
          <IconButton
            color="primary"
            size="small"
            sx={{
              backgroundColor: 'primary.main',
              color: 'white',
              '&:hover': {
                backgroundColor: 'primary.dark',
              },
              mr: 1
            }}
            onClick={handleOpenDialog}
          >
            <AddIcon />
          </IconButton>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              color: 'text.primary',
              cursor: 'pointer'
            }}

          >
            Add New Delegation
          </Typography>
        </Box>

        {/* Data Grid Table */}
        <DataGridTable
          rows={rows}
          columns={columns}
          rowHeight={55}
          density="standard"
          pageSize={10}
          pageSizeOptions={[5, 10, 25]}
          pagination={true}
          checkboxSelection={false}
          disableRowSelectionOnClick={true}
          sx={{
            mt: 1, // Add margin top to accommodate the button
            '& .MuiDataGrid-cell--editable': {
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
            },
          }}
        />
      </Box>
      <DelegationDialog
        open={delegationDialogOpen}
        onClose={handleCloseDialog}
        employeeOptions={employeeOptions}
        onRefresh={handleRefresh}
        selectedDelegation={selectedDelegation}
        onAlert={onAlert}
      />
      <DelegationDeleteConfirmationDialog
        open={deleteDelegationConfirmDialogOpen}
        onClose={handleCloseConfirmDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Delegation"
        message={
          delegationDetails
            ? `Are you sure you want to delete the delegation to ${delegationDetails.delegatedTo} from ${delegationDetails.fromDate} to ${delegationDetails.toDate}?`
            : "Are you sure you want to delete this delegation?"
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="delete"
      />
    </>
  );
};

export default DelegationDataGrid;
