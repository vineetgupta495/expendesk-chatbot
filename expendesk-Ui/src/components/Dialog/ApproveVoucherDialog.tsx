import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ApproveContext {
  source?: 'trip' | 'consolidated';
  data?: any;
}

interface ApproveVoucherDialogProps {
  open: boolean;
  onClose: () => void;
  onApprove?: (context?: ApproveContext) => void;
  title?: string;
  message?: string; // 👈 Add message prop
  context?: ApproveContext;
}

const ApproveVoucherDialog: React.FC<ApproveVoucherDialogProps> = ({
  open,
  onClose,
  onApprove,
  title,
  message,
  context,
}) => {
  const { t } = useTranslation();

  const handleApproveClick = () => {
    onApprove?.(context);
  };

  const displayMessage =
    message ||
    t("Approver.confMsg") ||
    "Are you sure you want to approve this voucher?";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title || t("Approver.ApproveVoucher")}</DialogTitle>
      <DialogContent>
        <Typography>{displayMessage}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        <Button
          onClick={handleApproveClick}
          color="primary"
          variant="contained"
        >
          {t("common.button.Approve")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ApproveVoucherDialog;
