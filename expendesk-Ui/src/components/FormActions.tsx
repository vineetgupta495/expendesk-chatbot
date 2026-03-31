import React from "react";
import { Box, Button, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";

interface FormActionsProps {
  onCancel: () => void;
  onSave: () => void;
  isFormValid?: boolean;
  editIndex: any;
  saveButtonLabel?: string;
  hasDefaultDate?: any
  hasUserChangedDate?: any
  hasEmployeeChanged?: boolean;
}

const FormActions: React.FC<FormActionsProps> = ({
  onCancel,
  onSave,
  isFormValid,
  editIndex,
  saveButtonLabel,
  hasDefaultDate,
  hasUserChangedDate,
  hasEmployeeChanged
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  console.log('hasDefaultDate, hasUserChangedDate, isFormValid', hasDefaultDate, hasUserChangedDate, isFormValid);
  const buttonText =
    saveButtonLabel ||
    (editIndex !== null ? t("common.Update") : t("common.save"));
  console.log("isFormValid**", isFormValid)
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        gap: 1,
      }}
    >
      <Button
        variant="outlined"
        onClick={onCancel}
        sx={{
          borderRadius: 2,
          px: 1.5,
          py: 0.5, // smaller vertical padding
          textTransform: "none",
          fontWeight: 500,
          fontSize: "0.75rem", // smaller font
          color: theme.palette.grey[700],
          borderColor: theme.palette.grey[400],
          "&:hover": {
            borderColor: theme.palette.grey[600],
            backgroundColor: theme.palette.action.hover,
          },
        }}
      >
        {t("common.cancel")}
      </Button>
      <Button
        variant="contained"
        onClick={onSave}
        // disabled={
        //   !isFormValid ||
        //   (!hasDefaultDate && !hasUserChangedDate && !hasEmployeeChanged)
        // }
        disabled={
  !isFormValid ||
  (editIndex !== null && !hasDefaultDate && !hasUserChangedDate && !hasEmployeeChanged)
}
        // disabled={
        //   !isFormValid 
        // }
        sx={{
          borderRadius: 2,
          px: 2,
          py: 0.5,
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.75rem",
          boxShadow: "0px 2px 4px rgba(0,0,0,0.1)", // subtle shadow
          backgroundColor: theme.palette.primary.main,
          "&:hover": {
            backgroundColor: theme.palette.primary.dark,
            boxShadow: "0px 3px 5px rgba(0,0,0,0.15)",
          },
        }}
      >
        {buttonText}
      </Button>
    </Box>
  );
};

export default FormActions;
