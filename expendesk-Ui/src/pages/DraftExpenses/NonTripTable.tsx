import React, { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { GetDraftNonTripVoucherList } from '../../server/api/getAllDraftVoucherNonTrip';
import { authService } from '../../services/api';
import DataGridTable from '../../components/DataGridaTable/DataGridTable';
import { VoucherExtractedData } from '../../intefaces/InvoiceTypeInterface';
import { useNavigate } from 'react-router-dom';
import { getVoucherColumns } from '../../components/utis/voucherColumns';
import LoadingBackdrop from '../../components/Loader/Loader';
import { useTranslation } from 'react-i18next';

const NontripVoucherDraftExpenseList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [rows, setRows] = useState<VoucherExtractedData[]>([]);
  const [selectedRows, setSelectedRows] = useState<VoucherExtractedData[]>([]);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [isLoading, setIsloading] = useState<boolean>(false);

  const handleContinue = () => {
    navigate('/dashboard/expense/dataview', {
      state: {
        voucher_data: selectedRows,
        path: '/dashboard/expense/expense-list'
      },
    });
  };

  const fetchDraftVouchers = async (parsedEmployeeId: number): Promise<void> => {
    try {
      setIsloading(true)
      const response = await GetDraftNonTripVoucherList(parsedEmployeeId);
      const data = response.data || [];

      setOriginalData(data);

      const filteredData: VoucherExtractedData[] = data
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


  const handleSelectionChange = (selectionModel: any) => {

    let selectedIds: number[] = [];

    if (selectionModel && selectionModel.ids && selectionModel.ids instanceof Set) {
      selectedIds = Array.from(selectionModel.ids);
    } else {
      console.error("Unexpected selection model format:", selectionModel);
      return;
    }


    const selectedCompleteData = selectedIds.map((selectedId: number) => {
      return originalData.find((item) => item.voucher_id === selectedId);
    }).filter(Boolean);


    setSelectedRows(selectedCompleteData);
  };


  return (
    <>
      <LoadingBackdrop open={isLoading} />
      <Box>
        {rows.length === 0 ? (
          <Box
            sx={{
              height: 200,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              border: "1px dashed",
              borderColor: "grey.400",
              borderRadius: 2,
              bgcolor: "grey.50",
              color: "text.secondary",
              gap: 1,
              mt: 2
            }}
          >
            <Typography variant="h6" color="text.primary">
              {t("draftVoucherTable.NoNonTripDraftVouchersFound")}
            </Typography>
            <Typography variant="body2">
              {t("draftVoucherTable.Youhaven’tcreatedanydraftsyet")}
            </Typography>
          </Box>
        ) : (
          <>
            <DataGridTable
              rows={rows}
              columns={columns}
              checkboxSelection
              onRowSelectionModelChange={handleSelectionChange}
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
              pageSize={8}
            />
            {selectedRows.length > 0 && (
              <Box mt={2} display="flex" justifyContent="flex-end">
                <Button variant="contained" color="secondary" onClick={handleContinue}>
                  {t('draftVoucherTable.Continue')}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>
    </>
  );
};

export default NontripVoucherDraftExpenseList;
