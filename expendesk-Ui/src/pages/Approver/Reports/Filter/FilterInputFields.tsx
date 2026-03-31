import React from 'react';

import CustomDropdown from '../../../../components/InputFields/SelectDropDownField';
import { Box, Grid, Typography, useTheme } from '@mui/material';
import { CalendarIcon } from '@mui/x-date-pickers';
import LuggageIcon from '@mui/icons-material/Luggage';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AbcIcon from '@mui/icons-material/Abc';
import CustomDatePicker from '../../../../components/InputFields/InputDateField';
import { ExpenseReportFilters } from '../../../../intefaces/ExpenseReportFilterInterface';
import { useTranslation } from "react-i18next";

interface FilterInputFieldsProps {
  filters: ExpenseReportFilters
  onFiltersChange: (name: string, value: string | boolean | null) => void;
}

const FilterInputFields: React.FC<FilterInputFieldsProps> = ({
  filters,
  onFiltersChange
}) => {

  const theme = useTheme();
  const { t } = useTranslation();

  const handleTripTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value === "ALL" ? null : e.target.value === "true";
    console.log("the trip type is changed", e.target.value);
    onFiltersChange('isTrip', value);
  };


  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedStatus = e.target.value;

    console.log("selectedStatus", selectedStatus)

    if (selectedStatus === 'ALL') {
      // When "All" is selected, set both fields to null
      onFiltersChange('voucher_status', null);
      onFiltersChange('isReviewed', null);
    } else {
      const isReviewed = selectedStatus !== 'D';

      // Update both fields
      onFiltersChange('voucher_status', selectedStatus);
      onFiltersChange('isReviewed', isReviewed);
    }
  };


  const handleInvoiceTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const selectedType = e.target.value;

    if (selectedType === 'ALL') {
      onFiltersChange('invoice_type', null);

    } else {

      onFiltersChange('invoice_type', selectedType);

    }

  };

  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split('-');
    if (!day || !month || !year) return null;
    return new Date(+year, +month - 1, +day);
  };

  const onDateChange = (date: Date | null) => {
    if (date) {
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${date.getFullYear()}`;
      onFiltersChange('invoice_start_date', formattedDate);
    } else {
      onFiltersChange('invoice_start_date', '');
    }
  };

  const onEndDateChange = (date: Date | null) => {
    if (date) {
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${date.getFullYear()}`;
      onFiltersChange('invoice_end_date', formattedDate);
    } else {
      onFiltersChange('invoice_end_date', '');
    }
  };

  const getMaxStartDate = (): Date | undefined => {
    const endDate = parseDate(filters.invoice_end_date || '');
    if (endDate) {
      const maxStartDate = new Date(endDate);
      maxStartDate.setDate(endDate.getDate() - 1);
      return maxStartDate;
    }
    return undefined;
  };

  const getFinancialYearStart = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); 

    const year = currentMonth < 3 ? currentYear - 1 : currentYear;

    return new Date(year, 3, 1); 
  };


  return (
    <Grid container spacing={2} alignItems="end" wrap="nowrap" sx={{ overflow: 'hidden' }}>
      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LuggageIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("voucherWiseExpenseReport.filter.journeyType")}
            </Typography>
          </Box>
          <CustomDropdown
            label=""
            name="isTrip"
            value={filters.isTrip === null ? 'ALL' : (filters.isTrip ? 'true' : 'false')}
            onChange={handleTripTypeChange}
            options={[
              { label: 'Trip & Non Trip', value: "ALL" },
              { label: 'Trip', value: "true" },
              { label: 'Non Trip', value: "false" },
            ]}
          />

        </Box>
      </Grid>


      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <ReceiptIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("voucherWiseExpenseReport.filter.voucherStatus")}
            </Typography>
          </Box>
          <CustomDropdown
            label=""
            name="voucher_status"
            value={filters.voucher_status || 'ALL'}
            onChange={handleStatusChange}
            options={[
              { label: 'All', value: "ALL" },
              { label: 'In Process', value: 'S' },

              { label: 'Approved', value: 'A' },
              { label: 'Rejected', value: 'R' },
              { label: 'Queried', value: 'Q' }
            ]}
          />
        </Box>
      </Grid>


      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <AbcIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("voucherWiseExpenseReport.filter.invoiceType")}
            </Typography>
          </Box>
          <CustomDropdown
            label=""
            name="invoice_type"
            value={filters.invoice_type || 'ALL'}
            onChange={handleInvoiceTypeChange}
            options={[
              { label: 'All', value: 'ALL' },
              { label: 'Hotel', value: 'Hotel' },
              { label: 'Conveyance', value: 'Conveyance' },
              { label: 'Food', value: 'Food' },
              { label: 'Miscellaneous', value: 'Miscellaneous' }
            ]}
          />
        </Box>
      </Grid>


      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <CalendarIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("voucherWiseExpenseReport.filter.invoiceDateFrom")}
            </Typography>
          </Box>
          <CustomDatePicker
            label=""
            value={parseDate(filters.invoice_start_date || '')}
            onChange={onDateChange}
            format="dd-MM-yyyy"
            minDate={getFinancialYearStart()}
            maxDate={getMaxStartDate()}
            clearable={true}
          />
        </Box>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <CalendarIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("voucherWiseExpenseReport.filter.invoiceDateTo")}
            </Typography>
          </Box>
          <CustomDatePicker
            label=""
            value={parseDate(filters.invoice_end_date || '')}
            onChange={onEndDateChange}
            format="dd-MM-yyyy"
            minDate={filters.invoice_start_date ? (parseDate(filters.invoice_start_date) || undefined) : getFinancialYearStart()}
            maxDate={new Date()}
          />
        </Box>
      </Grid>

    </Grid>
  );
};

export default FilterInputFields;