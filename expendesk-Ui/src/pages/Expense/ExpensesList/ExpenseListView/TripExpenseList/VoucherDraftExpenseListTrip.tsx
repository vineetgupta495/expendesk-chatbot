import React, { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import { GetDraftNonTripVoucherList } from '../../../../../server/api/getAllDraftVoucherNonTrip';
import { authService } from '../../../../../services/api';
import DataGridTable from '../../../../../components/DataGridaTable/DataGridTable';
import { VoucherExtractedData } from '../../../../../intefaces/InvoiceTypeInterface';
import { useNavigate } from 'react-router-dom';
import { getVoucherColumns } from '../../../../../components/utis/voucherColumns';
import { extractTripDetails } from '../../../../../components/utis/organiseTripDetails';
import LoadingBackdrop from '../../../../../components/Loader/Loader';
import { Trip } from '../../../../../intefaces/TripListInterface';
import { ThemeProvider } from '@emotion/react';
import theme_for_grid from '../../../../../components/DataGridaTable/GridTheme';
import { useTranslation } from 'react-i18next';

interface VoucherDraftExpenseListTripProps {
  data: any[];
  tripDeatils?: any[];
  //tripDeatils?: Trip;
}
const VoucherDraftExpenseListTrip: React.FC<VoucherDraftExpenseListTripProps> = ({ data, tripDeatils }) => {
  const navigate = useNavigate();
const { t } = useTranslation();
  const [rows, setRows] = useState<VoucherExtractedData[]>([]);
  const [selectedRows, setSelectedRows] = useState<VoucherExtractedData[]>([]);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [isLoading,setIsloading] = useState<boolean>(false);

  

  const { tripId, trip_data } = extractTripDetails(tripDeatils);


  const handleContinue = () => {
    navigate('/dashboard/expense/dataview', {
      state: {
        voucher_data: selectedRows,
        tripId: tripId,
        trip_data: trip_data,
        path:'/dashboard/expense/expense-list',
        expense_status:"D"
      },
    });
  };

  const fetchDraftVouchers = async (data: any[]): Promise<void> => {
    try {
      setIsloading(true)
      setOriginalData(data);

      const filteredData = data
        .map((item: any) => ({
          id: item.voucher_id,
          invoice_date: item.invoice_date,
          category: item.invoice_type,
          amount: item.total_amount,
          claimed_amount: item.claimed_amount || 0,
          is_reviewed: item.is_reviewed,
          expense_type_id: item.expense_type_id
        }))


      setRows(filteredData as any[]);
      setSelectedRows(data);
      setIsloading(false)
    } catch (error) {
      setIsloading(false)
      console.error('Error fetching draft vouchers:', error);
    }
  };


  useEffect(() => {
    fetchDraftVouchers(data);
  }, [data]);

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
        // checkboxSelection
        // onRowSelectionModelChange={handleSelectionChange}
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

export default VoucherDraftExpenseListTrip;
