// components/ApprovalAmountField.tsx
import React from 'react';
import { TextField, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { formatAmount } from '../../../../../../../components/utis/numberFormate';

interface ApprovalAmountFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const ApprovalAmountField: React.FC<ApprovalAmountFieldProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  console.log("disabled",disabled)
  const {t} =useTranslation()
  return (
    <Grid item xs={12} sm={4} md={4} lg={3}>
      <TextField
        label={t("Approver.hotelConsolidation.ApprovalAmount")}
        value={formatAmount(value)}
        onChange={(e) => onChange(e.target.value)}
        type="number"
        size="small"
        fullWidth
        disabled={disabled}
        inputProps={{ min: 0, step: "0.01" }}
        sx={{
          '& .MuiInputLabel-root': {
            fontSize: '0.875rem',
          },
          '& .MuiInputBase-input': {
            fontSize: '0.875rem',
          },
        }}
      />
    </Grid>
  );
};

export default ApprovalAmountField;
