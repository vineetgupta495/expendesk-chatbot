import React from 'react';
import { Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

interface WithoutInvoiceExpensesButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

const WithoutInvoiceExpensesButton: React.FC<WithoutInvoiceExpensesButtonProps> = ({
  onClick,
  disabled = false
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      startIcon={<Add />}
      onClick={onClick}
      disabled={disabled}
      sx={{
        '&:hover': {
        },
        '&:disabled': {
          borderColor: theme.palette.grey[400],
          color: theme.palette.grey[400],
        },
        textTransform: 'none',
        fontWeight: 500,
        minWidth: 'auto',
        whiteSpace: 'nowrap'
      }}
    >
      {t("expenseSelector.trip.DataView.WithoutInvoiceExpenses")}
    </Button>
  );
};

export default WithoutInvoiceExpensesButton;