// components/InvoiceDetailsSection.tsx

import React from 'react';
import {
  Grid,
  Paper,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Stack
} from '@mui/material';
import InvoiceField from './InvoiceField';
import { useTranslation } from "react-i18next";

interface SectionField {
  title: string;
  fields: [string, string | number | null][];
}

interface InvoiceDetailsSectionProps {
  selectedRow: { remarks?: string };
  infoSummary: [string, string | number | null][];
  groupedSections: SectionField[];
  comparisonResult?: any;
  originalData?: any;
}

const InvoiceDetailsSection: React.FC<InvoiceDetailsSectionProps> = ({
  selectedRow,
  infoSummary,
  groupedSections,
  comparisonResult,
  originalData

}) => {
  const { t } = useTranslation();

  const isFieldChanged = (label: string): boolean => {
    if (!comparisonResult?.different || !comparisonResult?.field_comparison_results)
      return false;

    const results = comparisonResult.field_comparison_results;
    const cleanLabel = label.split('.').pop()?.toLowerCase() ?? '';

    for (const key of Object.keys(results)) {
      const cleanKey = key.toLowerCase();
      if (
        cleanKey.includes(cleanLabel) ||
        cleanLabel.includes(cleanKey) ||
        cleanKey.replace(/_/g, '').includes(cleanLabel.replace(/_/g, ''))
      ) {
        return results[key] === true;
      }
    }
    return false;
  };

    const getOriginalValue = (label: string): string | number | null => {
    if (!originalData) return null;
    const cleanLabel = label.split('.').pop()?.toLowerCase() ?? '';
    for (const key of Object.keys(originalData)) {
      const cleanKey = key.toLowerCase();
      if (
        cleanKey.includes(cleanLabel) ||
        cleanLabel.includes(cleanKey) ||
        cleanKey.replace(/_/g, '').includes(cleanLabel.replace(/_/g, ''))
      ) {
        return originalData[key];
      }
    }
    return null;
  };
  
  return (
    <Grid item xs={12} md={6}>
      <Paper elevation={2} sx={{ borderRadius: 3, p: 2.5, bgcolor: '#fff' }}>
        {selectedRow?.remarks && (
          <Card
            elevation={1}
            sx={{
              mb: 2,
              borderRadius: 2,
              backgroundColor: '#fff8e1',
              borderLeft: '5px solid #ff9800',
              px: 2,
              py: 1.5,
            }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={600}
              color="warning.main"
              gutterBottom
            >
              {/* Remarks */}
              {t("invoiceDetailSection.remarks")}
            </Typography>
            <Typography
              variant="body2"
              color="text.primary"
              sx={{ whiteSpace: 'pre-line' }}
            >
              {selectedRow.remarks}
            </Typography>
          </Card>
        )}

        {/* Invoice Summary */}
        <Card
          elevation={1}
          sx={(theme) => ({
            mb: 3,
            borderRadius: 2,
            backgroundColor: '#fafafa',
            borderLeft: `5px solid ${theme.palette.primary.main}`,
          })}
        >
          <CardHeader

            title={t("invoiceDetailSection.invoiceSummary")}
            titleTypographyProps={{ variant: 'subtitle2', fontWeight: 600 }}
            sx={{ pb: 0, pl: 2, pt: 1.5 }}
          />
          <CardContent sx={{ pt: 0.5, pl: 2, pb: 1.5 }}>
            <Grid container spacing={0.5}>
              {infoSummary.map(([label, value]) => {
                const changed = isFieldChanged(label);
                const originalValue = changed ? getOriginalValue(label) : null;
                return (
                  <InvoiceField
                    label={label}
                    value={value}
                    labelColor={changed ? '#ff9800' : undefined}
                    valueColor={changed ? '#ff9800' : undefined} 
                    originalValue={originalValue}
                    changed={changed}
                  />
                );
              })}
            </Grid>
          </CardContent>
        </Card>

        {/* Grouped Sections */}
        <Stack spacing={2}>
          {groupedSections.map((section, idx) => (
            <Card
              key={idx}
              elevation={1}
              sx={(theme) => ({
                mb: 3,
                borderRadius: 2,
                backgroundColor: '#fafafa',
                borderLeft: `5px solid ${theme.palette.primary.main}`,
              })}
            >
              <CardHeader

                title={t(section.title)}
                titleTypographyProps={{ variant: 'subtitle2', fontWeight: 600 }}
                sx={{ pb: 0, pl: 2, pt: 1.5 }}
              />
              <CardContent sx={{ pt: 0.5, pl: 2, pr: 2, pb: 1.5 }}>
                <Grid container spacing={0.5}>
                  {section.fields.map(([label, value]) => {
                    const changed = isFieldChanged(label);
                    const originalValue = changed ? getOriginalValue(label) : null;
                    return (
                        <InvoiceField
                          label={label}
                          value={value}
                          labelColor={changed ? '#ff9800' : undefined}
                          valueColor={changed ? '#ff9800' : undefined}
                          originalValue={originalValue}
                          changed={changed}
                        />
             
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Paper>
    </Grid>
  );
};

export default InvoiceDetailsSection;
