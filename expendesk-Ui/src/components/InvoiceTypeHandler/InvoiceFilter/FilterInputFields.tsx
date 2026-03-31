import React from 'react';
import { Grid, Box, Typography, useTheme } from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  Category as CategoryIcon,
  LocalBar as LiquorIcon
} from '@mui/icons-material';
import CustomDatePicker from '../../InputFields/InputDateField';
import CustomDropdown from '../../InputFields/SelectDropDownField';
import { InvoiceFIlter } from '../../../intefaces/InvoiceDateCategoryFilterInterface';
import { DateRangeConfig } from '../../../intefaces/DateRangeInterface';
import { useTranslation } from 'react-i18next';

interface FilterInputFieldsProps {
  filters: InvoiceFIlter;
  onDateChange: (date: Date | null) => void;
  onCategoryChange: (event: any) => void;
  onLiquorChange: (event: any) => void;
  DateRangeConfig: DateRangeConfig;
}

const FilterInputFields: React.FC<FilterInputFieldsProps> = ({
  filters,
  onDateChange,
  onCategoryChange,
  onLiquorChange,
  DateRangeConfig
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split('-');
    if (!day || !month || !year) return null;
    return new Date(+year, +month - 1, +day);
  };

  return (
    <Grid container spacing={2} alignItems="end">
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
              {t("invoiceTypehandler.filterField.date")}
            </Typography>
          </Box>
          <CustomDatePicker
            label=""
            value={parseDate(filters.consolidation_date)}
            onChange={onDateChange}
            format="dd-MM-yyyy"
            dateRangeConfig={DateRangeConfig}
          />
        </Box>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <CategoryIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: theme.palette.primary.dark,
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("invoiceTypehandler.filterField.category")}
            </Typography>
          </Box>
          <CustomDropdown
            label=""
            name="category"
            value={filters.category ? filters.category.toLowerCase() : ''}
            onChange={onCategoryChange}
             options={[
              // { label: "Hotel", value: "hotel" },
              { label: "Food", value: "food" },
              { label: "Conveyance", value: "conveyance" },
              { label: "Accommodation", value: "accommodation" },
              { label: "Software/Subscriptions", value: "software/subscriptions" },
              { label: "Stationery", value: "stationery" },
              { label: "Parking", value: "parking" },
              { label: "Printing/Photocopying", value: "printing/photocopying" },
              { label: "Membership/Fees", value: "membership/fees" },
              { label: "Training/Seminars", value: "training/seminars" },
              { label: "Miscellaneous", value: "miscellaneous" },
              { label: "Other", value: "other" }
            ]}
          />
        </Box>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LiquorIcon sx={{ fontSize: 18 }} color="error" />
            <Typography
              variant="subtitle2"
              sx={{
                color: "error.main",
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            >
              {t("invoiceTypehandler.categories.Liquor")}
            </Typography>
          </Box>
          <CustomDropdown
            label=""
            name="is_liquor"
            value={filters.is_liquor ? 'Yes' : 'No'}
            onChange={onLiquorChange}
             options={[
              { label: "Yes", value: 'Yes' },
              { label: "No", value: 'No' }
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
};

export default FilterInputFields;