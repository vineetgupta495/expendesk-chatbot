import { Box,Button,Typography } from '@mui/material';
import ExpenseReportsFilter, { ExpenseReportsFilterRef } from './Filter/FilterBar';
import VoucherTable from './InvoiceData/ExpenseList';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface';
import ActionButton from './ActionButtons';
import { useNavigate } from 'react-router-dom';
import { GetDraftTripVoucher } from '../../../server/api/getVoucherDraftsByTrip';
import { LocationState } from '../TripExpense/EditUpdateInvData';
import { GetTripDetails } from '../../../server/api/getTripDetails';
import { useTranslation } from 'react-i18next';
import { Download } from '@mui/icons-material';
import { exportTripToPDF } from '../../Approver/Approve-RejectPage/utils/exportTripUtils';
import { VoucherExportRow } from '../../Approver/Approve-RejectPage/TripReport';
import { FilterCriteria } from '../../Accounts_new/types/types';

const ApproverExpenseReports = () => {
  const [voucherDataList, setVoucherDataList] = useState<VoucherExtractedData[]>();
  const location = useLocation();
  const [alert, setAlert] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const filterRef = useRef<ExpenseReportsFilterRef>(null);
  const navigate = useNavigate();

  const routerPayload = location.state;
  const { t } = useTranslation()
  useEffect(() => {
    console.log("router payload at index", routerPayload)
  }, [])
const [filters, setFilters] = useState<FilterCriteria>({
    employee_id: '',
    department_id: '',
    expense_type_id: '',
    cost_id: '',
    project_id: '',
    from_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
    to_date: new Date().toISOString().slice(0, 10),
  });
  const handleRefresh = () => {
    filterRef.current?.fetchReport();
    console.log("handle refresh called");
  };

  const handleBack = async () => {
    if (routerPayload) {
      if (routerPayload.tripId) {
        try {
          const tripdetailsresponse = await GetDraftTripVoucher(routerPayload.tripId);
          const tripDataResponse = await GetTripDetails(routerPayload.tripId);

          const locationState: LocationState = {
            voucher_data: tripdetailsresponse.data,
            tripId: routerPayload.tripId,
            trip_data: tripDataResponse.data,
          };

          navigate('/dashboard/expense/dataview', { state: locationState });

        } catch (error) {
          console.error('Error fetching trip data:', error);
          setAlert({ type: 'error', message: 'Failed to fetch draft vouchers or trip details.' });
        }
      } else {
        console.log('routerPayload present, but no tripId – going back...');
        window.history.back();
      }
    } else {
      console.log('No routerPayload – navigating to dashboard...');
      navigate('/dashboard');
    }
  };

  const formatExportData = (tripData: any[]): VoucherExportRow[] => {
    return tripData.map((row) => {
      console.log("row", row);
      return {
        employeeDetails: `${row.employee_name || ''}`,
        department: row.department_name || 'N/A',
        category: row.expense_type || 'N/A',
        tripName: row.trip_name || 'N/A',
        date: row.conlidationdate_date_str || 'N/A',
        total: row.claimed_amount || '0',
        approved: row.approved_amount || '0',
        rejected: row.rejected_amount || '0',
        pending:
          row.status === "Pending"
            ? String(
              (Number(row.claimed_amount) || 0) -
              (Number(row.approved_amount) || 0) -
              (Number(row.rejected_amount) || 0)
            )
            : "0",
        status: row.status || 'N/A',
        action_date: row.updated_on_str || 'N/A'
      };
    });
  };

  const getFilterSummary = (): Record<string, string> => ({
    'Employee Name': filters.employee_name ?? 'All',
    'Department': filters.department_name ?? 'All',
    'Expense Type': filters.expense_type ?? 'All',
    'From Date': filters.from_date ?? '',
    'To Date': filters.to_date ?? '',
  });

  return (
    <>
      <ExpenseReportsFilter
        ref={filterRef}
        defaultFilterData={routerPayload}
        onReportDataUpdate={(dataList) => setVoucherDataList(dataList)}
      />
{console.log("Voucher Data List:", voucherDataList)}
      {voucherDataList && voucherDataList.length > 0 ? (
        <VoucherTable
          data={voucherDataList}
          onRefreshNeeded={handleRefresh}
          onAlert={(type, message) => setAlert({ type, message })}
        />
      ) : (
        <Box
          sx={{
            height: 300,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px dashed",
            borderColor: "grey.400",
            borderRadius: 2,
            bgcolor: "grey.50",
            color: "text.secondary",
            gap: 1
          }}
        >
          <Typography variant="h6" color="text.primary">
            {t("EmptyDataField.NoVouchersFound")}
          </Typography>
        </Box>
      )}

      <Box mt={2} display="flex" justifyContent="flex-end" gap={1}>
        <ActionButton onClick={handleBack} />
        <Button
              variant="outlined"
              startIcon={<Download />}
              size="small"
              onClick={() => exportTripToPDF(formatExportData(voucherDataList || []), getFilterSummary(), 'Trip_Report')}
            >
              {t("Approver.ApproverCatDayWiseExpenseReport.exportToPDF")}
            </Button>
      </Box>
    </>
  );
};

export default ApproverExpenseReports;