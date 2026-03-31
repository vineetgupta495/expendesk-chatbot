
//// open when kirti check-in date filter in approver dashboard ////
import React, { useState, useEffect } from 'react';
import { Box, Button, Paper } from '@mui/material';
import ExpenseTabs from './Components/ExpenseTabs';
import EmployeeDropdown from './Components/EmployeeChoosingDropdown';
import { ApproverDashboardCardData, ApproverSummaryInterface, Voucher } from '../../../intefaces/ApproverSummaryInterface';
import { PostDashboardApproverSummary } from '../../../server/api/postDashboardApproverSummary';
import { authService } from '../../../services/api';
import LoadingBackdrop from '../../../components/Loader/Loader';
import CustomDatePicker from '../../../components/InputFields/InputDateField'; // adjust path as needed
import { useTranslation } from 'react-i18next';

interface Props {
  tab: number;
  setTab: (val: number) => void;
  onApproverDashboardCardData: (data: ApproverDashboardCardData[]) => void;
}

const getDefaultDates = () => {
  const today = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  return {
    from_date: formatDate(oneMonthAgo),
    to_date: formatDate(today),
  };
};

const parseLocalDate = (dateStr: string) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const formatDateToYMD = (date: Date): string => {
  return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
};

const DashboardHeader: React.FC<Props> = ({ tab, setTab, onApproverDashboardCardData }) => {
  const [selectedSubordinateId, setSelectedSubordinateId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<{ from_date: string; to_date: string }>(getDefaultDates());
  const { t } = useTranslation()
  const handleFilterChange = (key: 'from_date' | 'to_date', value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const fetchApproverSummaryData = async (selectedSubordinate: number) => {
    try {
      setLoading(true);
      const fromDate = filters.from_date;
      const toDate = filters.to_date;

      if (!fromDate || !toDate) {
        console.error('From Date and To Date are required!');
        setLoading(false);
        return;
      }

      const payload = {
        is_trip: tab === 0 ? 'Y' : 'N',
        employee_id: parseInt(authService.getEmployeeId() || '0', 10),
        assigned_by_employee_id: selectedSubordinate,
        from_date: fromDate,
        to_date: toDate,
      };

      const response = await PostDashboardApproverSummary(payload);
      const transformed = transformData(response.data);
      onApproverDashboardCardData(transformed);
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchSubordinateData = (subordinateId: number) => {
    setSelectedSubordinateId(subordinateId);
    
  localStorage.setItem('selectedSubordinateId', subordinateId.toString());

    fetchApproverSummaryData(subordinateId);
  };

  useEffect(() => {
    if (selectedSubordinateId !== null) {
      fetchApproverSummaryData(selectedSubordinateId);
    }
  }, [tab]);

  const transformData = (data: ApproverSummaryInterface): ApproverDashboardCardData[] => {
    const calculateAmount = (vouchers: Voucher[]) =>
      vouchers.reduce((sum, voucher) => sum + voucher.voucher_amount, 0);

    return [
      { status: 'Pending', trip: data.pending_requests_trip?.trip_count ?? 0, voucher: data.pending_requests_voucher.voucher_count, amount: calculateAmount(data.pending_requests_voucher.vouchers), expense_status: 'S', trips: data.pending_requests_trip?.trips ?? null },
      { status: 'My Queries', trip: data.queried_requests_trip?.trip_count ?? 0, voucher: data.queried_requests_voucher.voucher_count, amount: calculateAmount(data.queried_requests_voucher.vouchers), expense_status: 'S', trips: data.queried_requests_trip?.trips ?? null },
      { status: 'In Workflow', trip: data.in_process_requests_trip?.trip_count ?? 0, voucher: data.in_process_requests_voucher.voucher_count, amount: calculateAmount(data.in_process_requests_voucher.vouchers), expense_status: 'S', trips: data.in_process_requests_trip?.trips ?? null },
      { status: 'Approved', trip: data.approved_requests_trip?.trip_count ?? 0, voucher: data.approved_requests_voucher.voucher_count, amount: calculateAmount(data.approved_requests_voucher.vouchers), expense_status: 'S', trips: data.approved_requests_trip?.trips ?? null },
      { status: 'Rejected', trip: data.rejected_requests_trip?.trip_count ?? 0, voucher: data.rejected_requests_voucher.voucher_count, amount: calculateAmount(data.rejected_requests_voucher.vouchers), expense_status: 'S', trips: data.rejected_requests_trip?.trips ?? null },
      { status: 'Partially Approved', trip: data.partly_approved_requests_trip?.trip_count ?? 0, voucher: data.partly_approved_requests_voucher.voucher_count, amount: calculateAmount(data.partly_approved_requests_voucher.vouchers), expense_status: 'S', trips: data.partly_approved_requests_trip?.trips ?? null },
    ];
  };

  return (
    <>
      <LoadingBackdrop open={loading} />

      <Paper sx={{ px: 2, py: 1, mb: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        {/* Tabs */}
        <Box sx={{ flexShrink: 0 }}>
          <ExpenseTabs tab={tab} setTab={setTab} />
        </Box>

        {/* Employee Dropdown */}
        <Box sx={{ flexShrink: 0 }}>
          <EmployeeDropdown onSubordinateChange={handleFetchSubordinateData} />
        </Box>

        {/* Spacer to push DatePickers & Button to right */}
        <Box sx={{ flexGrow: 1 }} />

        {/* DatePickers & Apply Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'nowrap' }}>
          <CustomDatePicker
            label={t("common.FromDate")}
            value={filters.from_date ? parseLocalDate(filters.from_date) : null}
            onChange={(date) => handleFilterChange('from_date', date ? formatDateToYMD(date) : '')}
            format="dd-MM-yyyy"
            inputPadding="5px"
          />
          <CustomDatePicker
            label={t("common.ToDate")}
            value={filters.to_date ? parseLocalDate(filters.to_date) : null}
            onChange={(date) => handleFilterChange('to_date', date ? formatDateToYMD(date) : '')}
            format="dd-MM-yyyy"
            inputPadding="5px"
          />
          <Button
            variant="contained"
            sx={{ height: '36px', px: 2, minWidth: '80px' }}
            onClick={() => {
              if (selectedSubordinateId !== null) {
                fetchApproverSummaryData(selectedSubordinateId);
              }
            }}
          >
            {t("common.Apply")}
          </Button>
        </Box>
      </Paper>

    </>
  );

};

export default DashboardHeader;


