import React, {useState } from "react";
import { Typography, Box, Button, CircularProgress } from "@mui/material";

import CustomDialog from "../Dialog/CustomDialog";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import VoucherViewContent from "./VoucherViewer";
import { VoucherSaveService } from "../InvoiceTypeHandler/ActionButtons/service/VoucherSaveService";
import { QueryItem } from "../../pages/Dashboard/components/QueryViewer";
import { useTranslation } from "react-i18next";

interface VoucherViewDialogProps {
  open: boolean;
  onClose: () => void;
  data: VoucherExtractedData;
  onAlert: (type: "success" | "error", message: string) => void;
  onDeleteSuccess?: () => void;
  onRefreshData?: () => void;
  fromSentBack?: boolean;
  showDeleteButton?: boolean;

  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  onResubmitSuccess?: () => void;
  fromApprover?: boolean;
  fromApproverSentBack?: boolean; // New prop to indicate if the content is viewed by an approver
}

const VoucherViewDialog: React.FC<VoucherViewDialogProps> = ({
  open,
  onClose,
  data,
  onAlert,
  onDeleteSuccess,
  onRefreshData,
  fromSentBack,
  showDeleteButton = false,
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  onResubmitSuccess,
  fromApprover,
  fromApproverSentBack
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { t } = useTranslation()

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      // Create service instance
      const voucherService = new VoucherSaveService(onAlert);
      const result = await voucherService.saveUnsubmittedDrafts([data], false, "Y");


      if (result === true) {
        // Close dialog on successful deletion
        onClose();
        // Call optional success callback
        onAlert('success', 'Invoice deleted!');
        onDeleteSuccess?.();
        onRefreshData?.();
      }
    } catch (error) {
      onAlert('error', 'Failed to delete invoice');
    } finally {
      setIsDeleting(false);
    }
  };

  const shouldShowDeleteButton =
    showDeleteButton ?? (data?.expense_status !== null || !fromSentBack);


  const renderTitle = (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      width="100%"
    >
      <Typography variant="h6">{t("common.VoucherDetails")}</Typography>

      {shouldShowDeleteButton && (
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={handleDelete}
          disabled={isDeleting}
          sx={{ ml: 2 }}
          startIcon={
            isDeleting ? <CircularProgress size={16} color="inherit" /> : null
          }
        >
          {isDeleting ? "Deleting..." : t("invoiceTypehandler.button.deleteInvoice")}
        </Button>
      )}





    </Box>
  );

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={renderTitle}
      maxWidth="lg"
      fullWidth
      content={
        <>

          <VoucherViewContent
            data={data}
            fromSentBack={fromSentBack}
            fromApproverSentBack={fromApproverSentBack}
            queries={queries}
            queriesPrev={queriesPrev}
            tripName={tripName}
            answer={answer}
            onAnswerChange={onAnswerChange}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={onSend}
            fromSubmitter={fromSubmitter}
            onResubmitSuccess={onResubmitSuccess}
            fromApprover={fromApprover}
          />


        </>
      }
    />
  );
};

export default VoucherViewDialog;
