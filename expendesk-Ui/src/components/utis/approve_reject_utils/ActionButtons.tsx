import React from "react";
import { Stack, Button } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useTranslation } from "react-i18next";

interface ActionButtonsProps {
  disabled: boolean;
  onApprove: () => void;
  onReject: () => void;
  onQuery: () => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  disabled,
  onApprove,
  onReject,
  onQuery,
}) => {
  const { t } = useTranslation();

  return (
    <Stack direction="row" spacing={1}>
      <Button
        variant="contained"
        color="success"
        size="small"
        startIcon={<CheckCircleOutlineIcon />}
        onClick={onApprove}
        disabled={disabled}
      >
        {t("approverActionButtons.approve")}
      </Button>

      <Button
        variant="outlined"
        color="error"
        size="small"
        startIcon={<CancelOutlinedIcon />}
        onClick={onReject}
        disabled={disabled}
      >
        {t("approverActionButtons.reject")}
      </Button>

      <Button
        variant="outlined"
        color="primary"
        size="small"
        startIcon={<HelpOutlineIcon />}
        onClick={onQuery}
        disabled={disabled}
      >
        {t("approverActionButtons.query")}
      </Button>
    </Stack>
  );
};
