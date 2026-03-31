import { useState, useEffect } from 'react';
import { Box, Paper, Button } from "@mui/material";
import DashboardHeader from './DashboardHeader';
import StatusCardList from './StatusCardList';
import DashboardCharts from './DashboardCharts';
import { authService } from '../../services/api';
import LoadingBackdrop from '../../components/Loader/Loader';
import { PostTripSummary } from '../../server/api/postTripSummary';
import { PostVoucherSummary } from '../../server/api/postVoucherSummary';
import { GetVoucherCount } from '../../server/api/getTrialVoucherCount';
import CustomDatePicker from '../../components/InputFields/InputDateField';
import { useTranslation } from 'react-i18next';
import { useInvalidateVoucherCount } from '../../layouts/hooks/useVoucherCount';

type TripStatus = { status: string; trip: number; voucher: number; amount: number };
type NonTripStatus = { status: string; voucher: number; amount: number };

const Dashboard = () => {
  const [tab, setTab] = useState(0);
  const [isLoading, setLoading] = useState(false);
  const [tripStatuses, setTripStatuses] = useState<TripStatus[]>([]);
  const [nonTripStatuses, setNonTripStatuses] = useState<NonTripStatus[]>([]);
  const { t } = useTranslation();
  // const [withBillVoucherCount, setWithBillVoucherCount] = useState<number>(0);
  // const [withoutBillVoucherCount, setWithoutBillVoucherCount] = useState<number>(0);
  const invalidateVoucherCount = useInvalidateVoucherCount(); 
  const [filters, setFilters] = useState<{ from_date: string; to_date: string }>(() => {
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    const formatDate = (date: Date) => date.toISOString().split("T")[0];
    return {
      from_date: formatDate(oneMonthAgo),
      to_date: formatDate(today),
    };
  });

  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDateToYMD = (date: Date): string =>
    date.toLocaleDateString('en-CA'); // YYYY-MM-DD

  const handleFilterChange = (key: 'from_date' | 'to_date', value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const fetchJourneySummary = async () => {
    try {
      setLoading(true);

      const employeeId = parseInt(authService.getEmployeeId() || "0", 10);

      const trippayload = {
        is_trip: "Y",
        employee_id: employeeId,
        assigned_by_employee_id: 0,
        from_date: filters.from_date,
        to_date: filters.to_date,
      };

      const voucherpayload = {
        is_trip: "N",
        employee_id: employeeId,
        assigned_by_employee_id: 0,
        from_date: filters.from_date,
        to_date: filters.to_date,
      };

      const trialVoucherPayload = {
        employee_id: employeeId,
      };


      const [tripresponse, voucherresponse] = await Promise.all([
        PostTripSummary(trippayload),
        PostVoucherSummary(voucherpayload),
      ]);

      // const voucherCountResponse = await GetVoucherCount();
      // const { withBillCount, withoutBillCount } = voucherCountResponse.data;
      // setWithBillVoucherCount(withBillCount);
      // setWithoutBillVoucherCount(withoutBillCount);
      // localStorage.setItem('trialWithBillVoucherCount', String(withBillCount));
      // localStorage.setItem('trialWithoutBillVoucherCount', String(withoutBillCount));
      // window.dispatchEvent(new Event("voucherCountUpdated"));
invalidateVoucherCount();
      setTripStatuses(tripresponse.data || []);
      setNonTripStatuses(voucherresponse.data || []);
    } catch (error) {
      console.error("Failed to fetch trip summary:", error);
    } finally {
      setLoading(false);
    }
  };


  // ✅ SINGLE EFFECT – handles initial load + resubmit refresh
  useEffect(() => {
    // Initial dashboard load
    fetchJourneySummary();

    const refreshDashboard = () => {
      fetchJourneySummary();
      localStorage.removeItem('voucherResubmitSuccess');
    };

    // Listen for same-tab resubmit event
    window.addEventListener('voucher-resubmit', refreshDashboard);

    return () => {
      window.removeEventListener('voucher-resubmit', refreshDashboard);
    };
  }, []);

  return (
    <>
      <Paper sx={{ px: 2, py: 1, mb: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <DashboardHeader tab={tab} setTab={setTab} />

        <Box sx={{ flexGrow: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'nowrap' }}>
          <CustomDatePicker
            label={t("common.FromDate")}
            value={filters.from_date ? parseLocalDate(filters.from_date) : null}
            onChange={(date) =>
              handleFilterChange('from_date', date ? formatDateToYMD(date) : '')
            }
            format="dd-MM-yyyy"
            inputPadding="5px"
          />

          <CustomDatePicker
            label={t("common.ToDate")}
            value={filters.to_date ? parseLocalDate(filters.to_date) : null}
            onChange={(date) =>
              handleFilterChange('to_date', date ? formatDateToYMD(date) : '')
            }
            format="dd-MM-yyyy"
            inputPadding="5px"
          />

          <Button
            variant="contained"
            sx={{ height: '36px', px: 2, minWidth: '80px' }}
            onClick={fetchJourneySummary}
          >
            {t("common.Apply")}
          </Button>
        </Box>
      </Paper>

      <Paper>
        <LoadingBackdrop open={isLoading} />
        <Box p={1}>
          {tab === 0 && (
            <StatusCardList
              statuses={tripStatuses}
              isTrip
              isLoading={isLoading}
            />
          )}
          {tab === 1 && (
            <StatusCardList
              statuses={nonTripStatuses}
              isTrip={false}
              isLoading={isLoading}
            />
          )}
        </Box>
      </Paper>

      <DashboardCharts isLoading={isLoading} />
    </>
  );
};

export default Dashboard;
