import React, { useEffect, useState } from "react";
import { Typography, Box, Button, CircularProgress } from "@mui/material";
import CustomDialog from "../../../../components/Dialog/CustomDialog";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import VoucherViewContent from "./VoucherViewContent";
import { VoucherSaveService } from "../../../../components/InvoiceTypeHandler/ActionButtons/service/VoucherSaveService";
import { useTranslation } from "react-i18next";

interface VoucherViewDialogProps {
  open: boolean;
  onClose: () => void;
  data: VoucherExtractedData;
  onAlert: (type: "success" | "error", message: string) => void;
  onDeleteSuccess?: () => void;
  onRefreshData?: () => void; 
  fromSentBack?: boolean; 
}

const VoucherViewDialog: React.FC<VoucherViewDialogProps> = ({
  open,
  onClose,
  data,
  onAlert,
  onDeleteSuccess,
  onRefreshData,
  fromSentBack,
}) => {
  const { t } = useTranslation()
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    console.log('VoucherViewDialog mounted with data:', data);
  }, [data])

  const handleDelete = async () => {
    console.log('Delete button clicked', data);
    try {
      setIsDeleting(true);

      const voucherService = new VoucherSaveService(onAlert);
      const result = await voucherService.saveUnsubmittedDrafts([data], false, "Y");

      if (result === true) {
        onClose();
        onAlert('success', 'Invoice deleted!');
        onDeleteSuccess?.();
        onRefreshData?.();
      }
    } catch (error) {
      console.error('Error deleting voucher:', error);
      onAlert('error', 'Failed to delete invoice');
    } finally {
      setIsDeleting(false);
    }
  };

  const renderTitle = (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      width="100%"
    >
      <Typography variant="h6">{t("common.VoucherDetails")}</Typography>

      {data?.expense_status !== null || !fromSentBack && (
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
      content={<VoucherViewContent data={data} fromSentBack={fromSentBack} />}
    />
  );
};

export default VoucherViewDialog;
