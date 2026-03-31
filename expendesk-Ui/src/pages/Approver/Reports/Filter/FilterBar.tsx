import { Box, Typography } from '@mui/material';
import { Paper, Grid, useTheme } from '@mui/material';
import FilterInputFields from './FilterInputFields';
import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import FilterActionButtons from './FilterActionButtons';
import { postVoucherwiseApproverReport } from '../../../../server/api/postVoucherwiseApproverReport';
import LoadingBackdrop from '../../../../components/Loader/Loader';
import { authService } from '../../../../services/api';
import { ExpenseReportFilters } from '../../../../intefaces/ExpenseReportFilterInterface';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { useTranslation } from "react-i18next";

interface ExpenseReportsFilterProps {
  defaultFilterData?: ExpenseReportFilters & {
    status?: string;
    type?: string;
  };
  onReportDataUpdate?: (data: VoucherExtractedData[]) => void;
}
export interface ExpenseReportsFilterRef {
  fetchReport: () => Promise<void>;
}

const ExpenseReportsFilter = forwardRef<ExpenseReportsFilterRef, ExpenseReportsFilterProps>(
  ({ defaultFilterData, onReportDataUpdate }, ref) => {
    const theme = useTheme();
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);

    const { t } = useTranslation();

    const formatDate = (date: Date): string =>
      `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${date.getFullYear()}`;

    const [filters, setFilters] = useState<ExpenseReportFilters>({
      isReviewed: null,
      isTrip: true,
      voucher_status: null,
      invoice_start_date: null,
      invoice_end_date: formatDate(new Date()),
      invoice_type: null,
    });

    const [clearTriggered, setClearTriggered] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleFiltersChange = (name: string, value: string | boolean | null) => {
      if (name === 'isTrip') {
        setFilters(prev => ({
          ...prev,
          isTrip: value as boolean | null
        }));
      } else {
        setFilters(prev => ({
          ...prev,
          [name]: value
        }));
      }
    };

    const formatToApiDate = (dateStr: string | null): string | null => {
      if (!dateStr) return null;
      const [day, month, year] = dateStr.split('-');
      return `${year}-${month}-${day}`;
    };

    const mapStatusToVoucherStatus = (status?: string): string | null => {
      if (!status) return null;

      const statusMap: Record<string, string> = {
        'Pending': 'D',
        'Approved': 'A',
        'Rejected': 'R',
        'Partially Approved': 'P',
      };

      return statusMap[status] || null;
    };

    const mapTypeToIsTrip = (type?: string): boolean => {
      if (!type) return true;
      return type === 'trip';
    };

    const fetchReport = async (customFilters?: ExpenseReportFilters) => {
      const filtersToUse = customFilters || filters;

      const invoiceStartDateFormatted = formatToApiDate(filtersToUse.invoice_start_date);
      const invoiceEndDateFormatted = formatToApiDate(filtersToUse.invoice_end_date);

      const basePayload = {
        ...filtersToUse,
        invoice_start_date: invoiceStartDateFormatted,
        invoice_end_date: invoiceEndDateFormatted,
        employee_id: null,
        login_employee_id: parseInt(authService.getEmployeeId() || "0", 10),
      };

      try {
        setIsLoading(true);
        let responses: any[] = [];

        if (filtersToUse.voucher_status === "S") {
          const [resS, resW] = await Promise.all([
            postVoucherwiseApproverReport({ ...basePayload, voucher_status: "S" }),
            postVoucherwiseApproverReport({ ...basePayload, voucher_status: "W" }),
          ]);
          responses = [...resS.data, ...resW.data];
        } else {
          const res = await postVoucherwiseApproverReport({
            ...basePayload,
            voucher_status: filtersToUse.voucher_status,
          });
          console.log("res", res.data);
          responses = res.data.filter((item: any) => item.expense_status !== null);
        }

        responses.sort((a, b) => {
          const dateA = new Date(a.invoice_date).getTime() || 0;
          const dateB = new Date(b.invoice_date).getTime() || 0;
          return dateB - dateA;
        });

        onReportDataUpdate && onReportDataUpdate(responses);
      } catch (error) {
        console.error("API Error in fetchReport:", error);
      } finally {
        setIsLoading(false);
      }
    };

    useImperativeHandle(ref, () => ({
      fetchReport: () => fetchReport()
    }));

    useEffect(() => {
      if (defaultFilterData) {
        // ✅ Detect non-trip context from either type field or isTrip flag
        const isNonTrip = defaultFilterData.type === 'non-trip' ||
          defaultFilterData.isTrip === false;

        const newFilters = {
          // ✅ FIX: non-trip always gets isReviewed=null so the backend returns
          //    both draft and reviewed non-trip vouchers without review-state filtering.
          //    Trip context resolves isReviewed normally from status/type flags.
          isReviewed: isNonTrip
            ? null
            : (defaultFilterData.status || defaultFilterData.type ? true : (defaultFilterData.isReviewed ?? false)),

          isTrip: defaultFilterData.type
            ? mapTypeToIsTrip(defaultFilterData.type)
            : (defaultFilterData.isTrip ?? true),

          invoice_type: defaultFilterData.invoice_type ?? null,

          voucher_status: defaultFilterData.status
            ? mapStatusToVoucherStatus(defaultFilterData.status)
            : (defaultFilterData.voucher_status ?? "D"),

          invoice_start_date: defaultFilterData.invoice_start_date ?? null,
          invoice_end_date: defaultFilterData.invoice_end_date ?? formatDate(new Date()),
        };

        console.log("Setting filters from defaultFilterData:", newFilters);
        setFilters(newFilters);
        fetchReport(newFilters);
      } else {
        fetchReport();
      }
    }, [defaultFilterData]);

    useEffect(() => {
      if (clearTriggered) {
        fetchReport();
        setClearTriggered(false);
      }
    }, [filters, clearTriggered]);

    const handleSearch = async () => {
      fetchReport();
    };

    const handleClearFilter = () => {
      setFilters({
        isTrip: true,
        isReviewed: null,
        invoice_type: null,
        voucher_status: null,
        invoice_start_date: null,
        invoice_end_date: formatDate(new Date()),
      });
      setClearTriggered(true);
    };

    return (
      <>
        <LoadingBackdrop open={isLoading} />
        <Box>
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              mb: 1.5,
              borderRadius: 2,
              border: `2px solid transparent`,
              background: `linear-gradient(135deg, ${theme.palette.primary.light}15, ${theme.palette.secondary.light}15)`,
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: `0 4px 20px ${theme.palette.primary.main}30`,
                border: `2px solid ${theme.palette.primary.main}40`,
                transform: 'translateY(-1px)',
              },
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main}, ${theme.palette.error.main})`,
              },
            }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm="auto">
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                    letterSpacing: '-0.025em',
                    fontSize: '1rem',
                    textShadow: `0 1px 3px ${theme.palette.primary.main}20`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t("voucherWiseExpenseReport.title")}
                </Typography>
              </Grid>

              <Grid item xs>
                <FilterInputFields
                  filters={filters}
                  onFiltersChange={handleFiltersChange}
                />
              </Grid>

              <Grid item>
                <FilterActionButtons
                  onSearch={handleSearch}
                  onClear={handleClearFilter}
                />
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </>
    );
  }
);

ExpenseReportsFilter.displayName = 'ExpenseReportsFilter';

export default ExpenseReportsFilter;