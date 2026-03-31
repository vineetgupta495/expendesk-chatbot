import React, { useState } from "react";
import { Button, CircularProgress, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { transformVoucherData } from "../../../utis/transformVoucherResubmit";
import { VoucherSaveService } from "../service/VoucherSaveService";
import { QueryItem } from "../../../../pages/Dashboard/components/QueryViewer";
import { useTranslation } from "react-i18next";

interface DeletesubmitInvoiceProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert?: (type: 'success' | 'error', message: string) => void;
  onEligibilityCheckResponse?: (response: any) => void;
  onSuccess?: () => void;
  queries?: QueryItem[];
}

const DeleteSubmitButton: React.FC<DeletesubmitInvoiceProps> = ({
  currentData,
  onAlert,
  onEligibilityCheckResponse,
  onSuccess,
  queries
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReasonDialog, setShowReasonDialog] = useState(false);
  const [reason, setReason] = useState("");
  const { t } = useTranslation();

  // Default alert handler if none provided
  const defaultAlertHandler = (type: 'success' | 'error', message: string) => {
    console.log(`${type.toUpperCase()}: ${message}`);
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      (onAlert || defaultAlertHandler)('error', 'Please provide a reason for recalling');
      return;
    }

    setIsSubmitting(true);
    setShowReasonDialog(false);

    try {
      // Transform the voucher data and add reason
      const transformedData = transformVoucherData(currentData);

      // Add reason_deleted to each voucher
      transformedData.voucher_list = transformedData.voucher_list.map((voucher: any) => ({
        ...voucher,
        reason_deleted: reason
      }));

      let lastUnanswered: QueryItem | undefined = undefined;
      if (Array.isArray(queries)) {
        lastUnanswered = [...queries]
          .reverse()
          .find((q) => !q.query_response?.trim());
      }
      const queryId = lastUnanswered?.query_id;

      if (typeof queryId === 'number') {
        transformedData.query_id = queryId;
      }
      
      // Create VoucherSaveService instance
      const voucherSaveService = new VoucherSaveService(
        onAlert || defaultAlertHandler,
        onEligibilityCheckResponse
      );

      // Call recallSavedVouchers
      const saveResult = await voucherSaveService.recallSavedVouchers(transformedData, false);

      if (saveResult) {
        (onAlert || defaultAlertHandler)('success', 'Vouchers recalled successfully!');
        setReason(""); // Reset reason
        if (onSuccess) {
          onSuccess();
        }
      }

    } catch (error) {
      (onAlert || defaultAlertHandler)('error', 'An error occurred during recall');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDialog = () => {
    setShowReasonDialog(true);
  };

  const handleCloseDialog = () => {
    setShowReasonDialog(false);
    setReason("");
  };

  return (
    <>
      <Button
        variant="outlined"
        color="error"
        onClick={handleOpenDialog}
        disabled={isSubmitting}
      >
        Recall Invoice
      </Button>

      <Dialog open={showReasonDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Recall Reason</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Reason for Recall"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please provide a reason for recalling this voucher..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            color="error"
            variant="contained"
            disabled={isSubmitting || !reason.trim()}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {isSubmitting ? 'Recalling...' : 'Confirm Recall'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DeleteSubmitButton;