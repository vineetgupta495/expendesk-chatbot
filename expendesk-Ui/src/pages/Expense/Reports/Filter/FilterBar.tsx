import { Box } from '@mui/material';
import { Paper, Grid, useTheme } from '@mui/material';
import FilterInputFields from './FilterInputFields';
import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import FilterActionButtons from './FilterActionButtons';
import { PostSubmitterReport } from '../../../../server/api/postSubmitterReport';
import LoadingBackdrop from '../../../../components/Loader/Loader';
import { authService } from '../../../../services/api';
import { ExpenseReportFilters } from '../../../../intefaces/ExpenseReportFilterInterface';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';

interface ExpenseReportsFilterProps {
  defaultFilterData?: ExpenseReportFilters;
  onReportDataUpdate?: (data: VoucherExtractedData[]) => void;
}

// Define the ref type
export interface ExpenseReportsFilterRef {
  fetchReport: () => Promise<void>;
}

const ExpenseReportsFilter = forwardRef<ExpenseReportsFilterRef, ExpenseReportsFilterProps>(
  ({defaultFilterData, onReportDataUpdate }, ref) => {
    const theme = useTheme();

    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);

    const formatDate = (date: Date): string =>
      `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${date.getFullYear()}`;

    const [filters, setFilters] = useState<ExpenseReportFilters>({
      isReviewed: null,
      isTrip: true,
      invoice_no: null,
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



    const fetchReport = async (customFilters?: ExpenseReportFilters) => {
      const filtersToUse = customFilters || filters;

      const invoiceStartDateFormatted = formatToApiDate(filtersToUse.invoice_start_date);
      const invoiceEndDateFormatted = formatToApiDate(filtersToUse.invoice_end_date);

      const basePayload = {
        ...filtersToUse,
        invoice_start_date: invoiceStartDateFormatted,
        invoice_end_date: invoiceEndDateFormatted,
        employee_id: parseInt(authService.getEmployeeId() || "0", 10),
      };

      try {
        setIsLoading(true);

        let responses: any[] = [];

        if (filtersToUse.voucher_status === "S") {
          const [resS, resW] = await Promise.all([
            PostSubmitterReport({ ...basePayload, voucher_status: "S" }),
            PostSubmitterReport({ ...basePayload, voucher_status: "W" }),
          ]);
          responses = [...resS.data, ...resW.data];
        } else {
          const res = await PostSubmitterReport({
            ...basePayload,
            voucher_status: filtersToUse.voucher_status,
          });
          responses = res.data;
        }

        responses.sort((a, b) => {
          const dateA = new Date(a.invoice_date).getTime() || 0;
          const dateB = new Date(b.invoice_date).getTime() || 0;
          return dateB - dateA;
        });

        onReportDataUpdate && onReportDataUpdate(responses);
      } catch (error) {
        console.error("API Error in useEffect:", error);
      } finally {
        setIsLoading(false);
      }
    };

    useImperativeHandle(ref, () => ({
      fetchReport: () => fetchReport()
    }));

    useEffect(() => {
      if (defaultFilterData) {
        const newFilters = {
          isReviewed: defaultFilterData.isReviewed ?? false,
          isTrip: defaultFilterData.isTrip ?? true,
          invoice_no: defaultFilterData.invoice_no ?? null,
          voucher_status: defaultFilterData.voucher_status ?? "D",
          invoice_start_date: defaultFilterData.invoice_start_date ?? null,
          invoice_end_date: defaultFilterData.invoice_end_date ?? formatDate(new Date()),
          invoice_type: defaultFilterData.invoice_type ?? null,
        };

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
        isReviewed: false,
        invoice_no: null,
        voucher_status: "D",
        invoice_start_date: null,
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
      });
      setClearTriggered(true);
    };

    return (
      <>
        <LoadingBackdrop open={isLoading} />
        <Box>
          <Paper
            elevation={2}
            sx={{
              p: 1,
              mb: 1,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.light} 20%, ${theme.palette.primary.main} 100%)`,
              backdropFilter: 'blur(10px)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.primary.main} 100%)`,
              }
            }}
          >
            <Grid container spacing={1} alignItems="end">
              <Grid item xs={12} sm={9} md={9}>
                <FilterInputFields
                  filters={filters}
                  onFiltersChange={handleFiltersChange}
                />
              </Grid>
              <Grid item xs={12} sm={3} md={3}>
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
  });

ExpenseReportsFilter.displayName = 'ExpenseReportsFilter';

export default ExpenseReportsFilter;