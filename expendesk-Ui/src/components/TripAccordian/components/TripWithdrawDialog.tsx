import React from "react";
import { Typography, Button, Box } from "@mui/material";
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CustomDialog from "../../Dialog/CustomDialog";
import { useTranslation } from 'react-i18next';

interface TripWithdrawDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isProcessing: boolean;
  draftFileLength?: number;
}

const TripWithdrawDialog: React.FC<TripWithdrawDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isProcessing,
  draftFileLength = 0, // Default to 0
}) => {
  const hasDrafts = draftFileLength > 0;
  const { t } = useTranslation();

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'error.main' }}>
          {t("expenseSelector.trip.AccordionHeader.WithdrawTrip")}
        </Typography>
      }
      content={
        <>
          {hasDrafts ? (
            <Box display="flex" alignItems="center" gap={1}>
              <WarningAmberIcon color="warning" />
              <Typography variant="subtitle1" color="warning.main">
                {t("expenseSelector.trip.AccordionHeader.tripWithdrawDraftMsg", { count: draftFileLength })}
              </Typography>
            </Box>
          ) : (
            <Typography variant="subtitle1">
              {t("expenseSelector.trip.AccordionHeader.withdrawmsg")}
            </Typography>
          )}
        </>
      }
      actions={
        <>
          <Button
            onClick={onClose}
            variant="contained"
            color="primary"
            disabled={isProcessing}
          >
            {t("expenseSelector.trip.AccordionHeader.no")}
          </Button>
          <Button
            onClick={onConfirm}
            variant="contained"
            color="success"
            disabled={isProcessing}
          >
            {isProcessing ? t("expenseSelector.trip.AccordionHeader.processing") : t("expenseSelector.trip.AccordionHeader.yes")}
          </Button>
        </>
      }
    />
  );
};

export default TripWithdrawDialog;
