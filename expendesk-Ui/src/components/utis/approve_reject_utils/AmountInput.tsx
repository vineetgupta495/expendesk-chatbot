import React from "react";
import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";

interface AmountInputProps {
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  disabled,
  onChange,
}) => {
  const { t } = useTranslation();

  return (
    <TextField
      fullWidth
      size="small"
      label={t("Approver.hotelConsolidation.ApprovedAmount")}
      type="number"
      variant="outlined"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      sx={{ maxWidth: 200 }}
    />
  );
};
