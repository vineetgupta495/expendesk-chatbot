import CustomDialog from "../../../components/Dialog/CustomDialog";
import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { useTranslation } from "react-i18next";

interface RevokeQueryDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  voucherData?: any; // Optional: to show voucher details
  loading?: boolean;
}

const RevokeQueryDialog: React.FC<RevokeQueryDialogProps> = ({
  open,
  onClose,
  onConfirm,
  voucherData,
  loading = false
}) => {
  const {t} =useTranslation()
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={t("common.button.RevertQuery")}
      maxWidth="sm"
      fullWidth
      content={
        <Box sx={{ py: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {t("Approver.hotelConsolidation.confirmationmsgrevert")}
          </Typography>
          
          {/* Optional: Show voucher details */}
          {voucherData && (
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#f5f5f5', 
              borderRadius: 1,
              mb: 2 
            }}>
              {voucherData.voucher_id && (
                <Typography variant="body2" color="text.secondary">
                  <strong>{t("Approver.hotelConsolidation.VoucherID")}:</strong> {voucherData.voucher_id}
                </Typography>
              )}
              {voucherData.expense_type && (
                <Typography variant="body2" color="text.secondary">
                  <strong>{t("Approver.hotelConsolidation.ExpenseType")}:</strong> {voucherData.expense_type}
                </Typography>
              )}
              {voucherData.invoice_date && (
                <Typography variant="body2" color="text.secondary">
                  <strong>{t("Approver.hotelConsolidation.Date")}:</strong> {voucherData.invoice_date}
                </Typography>
              )}
            </Box>
          )}
          
          <Typography variant="body2" color="text.secondary">
           {t("Approver.hotelConsolidation.Thisactioncannotbeundone")}
          </Typography>
        </Box>
      }
      actions={
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            onClick={onClose}
            variant="outlined"
            disabled={loading}
          >
            {t("common.cancel")}
          </Button>
          <Button 
            onClick={handleConfirm}
            variant="contained"
            color="error"
            disabled={loading}
          >
            {loading ? 'Revoking...' : t("common.button.RevertQuery")}
          </Button>
        </Box>
      }
    />
  );
};

export default RevokeQueryDialog;
