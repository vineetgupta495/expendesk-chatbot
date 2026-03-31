import React, { useEffect, useState } from 'react';
import { Paper, Box, Typography, Button, CircularProgress } from '@mui/material';
import { Download } from '@mui/icons-material';
import FilterPanel from './components/FilterPanel';
import { FilterCriteria } from '../../Accounts_new/types/types';
import { authService } from '../../../services/api';
import { GetPendingTripVoucherList } from '../../../server/api/pendingTripApi';
import CategoryReportTable from './components/CategoryReportTable';
import { transformTripData } from './utils/transformUtils';
import { exportTripToExcel, exportTripToPDF } from './utils/exportTripUtils';
import { PostApproverReport } from '../../../server/api/postApproverReport';
import { useTranslation } from "react-i18next";


export interface VoucherExportRow {
  employeeDetails: string;
  department?: string;
  category: string;
  image?: string;
  tripName: string;
  invoiceNo?: string;
  date: string;
  total: string;
  rejected: string;
  approved: string;
  pending?: string;
  status: string;
}

export default function TripReport() {
  const employee_id = parseInt(authService.getEmployeeId()?.toString() || '0', 10);
  const {t} =useTranslation();
  const [filters, setFilters] = useState<FilterCriteria>({
    employee_id: '',
    department_id: '',
    expense_type_id: '',
    cost_id: '',
    project_id: '',
    from_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
    to_date: new Date().toISOString().slice(0, 10),
  });

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    const report_payload = {
      from_date: filters.from_date,
      to_date: filters.to_date,
      assigned_to: employee_id,
      action_type: ['A', 'R', 'S'],
      employee_id: filters.employee_id || null,
      department_id: filters.department_id || null,
      expense_type_id: filters.expense_type_id || null,
    }
    try {
      const response = await PostApproverReport(
        report_payload
      );
      setData(response.data);
    } catch (err) {
      console.error('Trip Report Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  console.log("data**", data)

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
      <FilterPanel
        filters={filters}
        onFilterChange={setFilters}
        title="Trip Category Filter"
        onSearch={fetchData}
      />

      <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden', p: 3, mt: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              size="small"
              onClick={() => exportTripToExcel(formatExportData(data), getFilterSummary(), 'Trip_Report')}
            >
              {t("Approver.ApproverCatDayWiseExpenseReport.exportToExcel")}
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              size="small"
              onClick={() => exportTripToPDF(formatExportData(data), getFilterSummary(), 'Trip_Report')}
            >
              {t("Approver.ApproverCatDayWiseExpenseReport.exportToPDF")}
            </Button>
          </Box>
        </Box>

        {loading ? ( // ✅ show loader
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="100px">
            <CircularProgress />
          </Box>
        ) : (
          <CategoryReportTable
            data={data}
            loading={loading}
            type="trip"
          />
        )}
      </Paper>
    </>
  );
}
