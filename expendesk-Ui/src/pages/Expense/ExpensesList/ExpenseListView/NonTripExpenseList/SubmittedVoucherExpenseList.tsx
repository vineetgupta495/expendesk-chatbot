
import React, { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import { GetNonTripVoucherByStatus } from '../../../../../server/api/getAllVoucherNonTripByStatus';
import { authService } from '../../../../../services/api';
import DataGridTable from '../../../../../components/DataGridaTable/DataGridTable';
import { VoucherExtractedData } from '../../../../../intefaces/InvoiceTypeInterface';
import { useNavigate } from 'react-router-dom';
import { getVoucherColumns } from '../../../../../components/utis/voucherColumns';
import LoadingBackdrop from '../../../../../components/Loader/Loader';
import { ThemeProvider } from '@emotion/react';
import theme_for_grid from '../../../../../components/DataGridaTable/GridTheme';
import { useTranslation } from 'react-i18next';

const SubmittedVoucherExpenseList: React.FC = () => {
  const navigate = useNavigate();
const { t } = useTranslation();
  const [rows, setRows] = useState<VoucherExtractedData[]>([]);
  const [selectedRows, setSelectedRows] = useState<VoucherExtractedData[]>([]);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [isLoading, setIsloading] = useState<boolean>(false);

  const handleContinue = () => {
    const updatedSelectedRows = selectedRows.map(row => ({
      ...row,
      is_submitted: "Y"
    }));

    navigate('/dashboard/expense/dataview', {
      state: {
        voucher_data: updatedSelectedRows,
      },
    });
  };


  const fetchDraftVouchers = async (parsedEmployeeId: number): Promise<void> => {
    try {
      //     const draftResponse = await GetDraftNonTripVoucherByStatus({
      //     employeeId: Number(authService.getEmployeeId()),
      //     isReviewed: 'N' 
      //   });
      setIsloading(true)
      const response = await GetNonTripVoucherByStatus({
        employeeId: parsedEmployeeId,
        expenseStatus: 'S'
      });
      const data = response.data || [];

      console.log("Fetched Data:", data);

      setOriginalData(data);

      const filteredData: VoucherExtractedData[] = data
        .map((item: any) => ({
          id: item.voucher_id,
          invoice_date: item.invoice_date,
          category: item.invoice_type,
          amount: item.total_amount,
          claimed_amount: item.claimed_amount || 0,
          is_reviewed: item.expense_status,
        }))

      setRows(filteredData);
      setIsloading(false)
    } catch (error) {
      setIsloading(false)
      console.error('Error fetching draft vouchers:', error);
    }
  };

  useEffect(() => {
    const employee_id = authService.getEmployeeId();
    const parsedEmployeeId = parseInt(employee_id?.toString() || '0', 10);
    fetchDraftVouchers(parsedEmployeeId);
  }, []);


 const columns = getVoucherColumns(t);

  // Update your selection handler
  const handleSelectionChange = (selectionModel: any) => {


    // Extract the selected IDs from the Set
    let selectedIds: number[] = [];

    if (selectionModel && selectionModel.ids && selectionModel.ids instanceof Set) {
      // Convert the Set to an array
      selectedIds = Array.from(selectionModel.ids);
    } else {
      console.error("Unexpected selection model format:", selectionModel);
      return;
    }



    // Map the selected IDs to their complete data objects
    const selectedCompleteData = selectedIds.map((selectedId: number) => {
      // Find the complete data item by matching voucher_id with the selected ID
      return originalData.find((item) => item.voucher_id === selectedId);
    }).filter(Boolean); // Filter out any undefined values


    setSelectedRows(selectedCompleteData);
  };

  return (
    <>
    {/* <ThemeProvider theme={theme_for_grid}> */}
      <LoadingBackdrop open={isLoading} />
      <Box>
        <DataGridTable
          rows={rows}
          columns={columns}
          checkboxSelection
          pagination={true}
          pageSize={10}
          pageSizeOptions={[25]}
          onRowSelectionModelChange={handleSelectionChange}
          sx={{
            '& .MuiDataGrid-columnHeaders': {
              //backgroundColor: 'secondary.light',  // Column header background color
              color: 'secondary.main',  // Text color for headers
            },
            '& .MuiDataGrid-cell': {
              fontSize: '14px',  // Cell font size
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 'bold',  // Bold column header text
            },
          }}
        />
        {selectedRows.length > 0 && (
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button variant="contained" color="secondary" onClick={handleContinue}>
              {/* Continue with {selectedRows.length} Selected */}
              {/* Continue */}
              {t("expenseSubmission.tripdata.Continue")}
            </Button>
          </Box>
        )}
      </Box>
      {/* </ThemeProvider> */}
    </>
  );
};

export default SubmittedVoucherExpenseList;
