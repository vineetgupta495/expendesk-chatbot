import React, { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import DataGridTable from '../../components/DataGridaTable/DataGridTable';
import { VoucherExtractedData } from '../../intefaces/InvoiceTypeInterface';
import { useNavigate } from 'react-router-dom';
import { getVoucherColumns } from '../../components/utis/voucherColumns';
import LoadingBackdrop from '../../components/Loader/Loader';
import { extractTripDetails } from '../../components/utis/organiseTripDetails';
import { Trip } from '../../intefaces/TripListInterface';
import { useTranslation } from 'react-i18next';

interface VoucherDraftExpenseListTripProps {
  data: any[];
  tripDeatils?: Trip;
}
const VoucherDraftExpenseListTrip: React.FC<VoucherDraftExpenseListTripProps> = ({ data, tripDeatils }) => {
  const navigate = useNavigate();
  console.log("tripDeatils in voucher draft", tripDeatils);
  const [rows, setRows] = useState<VoucherExtractedData[]>([]);
  const [selectedRows, setSelectedRows] = useState<VoucherExtractedData[]>([]);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [isLoading, setIsloading] = useState<boolean>(false);
  const { t } = useTranslation();


  const { tripId, trip_data } = extractTripDetails(tripDeatils);

  const handleContinue = () => {
    navigate('/dashboard/expense/dataview', {
      state: {
        voucher_data: selectedRows,
        tripId: tripId,
        trip_data: trip_data,
        path: '/dashboard/expense/expense-list',
        expense_status: "D"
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
          expense_type_id: item.expense_type_id,
          is_manual: item.is_manual,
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





  return (
    <>
      <LoadingBackdrop open={isLoading} />
      <Box>
        <DataGridTable
          rows={rows}
          columns={columns}
          sx={{
            '& .MuiDataGrid-columnHeaders': {
              color: 'secondary.main',
            },
            '& .MuiDataGrid-cell': {
              fontSize: '14px',
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 'bold',
            },
          }}
        />
        {selectedRows.length > 0 && (
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button variant="contained" color="secondary" onClick={handleContinue}>
              {t('draftVoucherTable.Continue')}
            </Button>
          </Box>
        )}
      </Box>
    </>
  );
};

export default VoucherDraftExpenseListTrip;
