import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Download } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface VoucherReportHeaderProps {
  onExport: (format: 'excel' | 'pdf' | 'excel_accounts') => void;
}

const VoucherReportHeader: React.FC<VoucherReportHeaderProps> = ({ onExport }) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h6" fontWeight="bold" color="primary">
        {t("account.ReportTitle")}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={() => onExport('excel')}
          size="small"
        >
          {t("account.ExportExcel")}
        </Button>

        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={() => onExport('excel_accounts')}
          size="small"
        >
          {t("account.ExportAccountsExcel")}
        </Button>

        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={() => onExport('pdf')}
          size="small"
        >
          {t("account.ExportPDF")}
        </Button>
      </Box>
    </Box>
  );
};

export default VoucherReportHeader;