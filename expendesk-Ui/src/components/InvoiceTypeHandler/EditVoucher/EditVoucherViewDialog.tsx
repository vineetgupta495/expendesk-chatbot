import React from "react";
import CustomDialog from "../../Dialog/CustomDialog";
import InvoiceVisualization from "../../InvoiceViewer/InvoiceVisualization";
import { useTranslation } from "react-i18next";

interface Voucher {
  file_name?: string;
  file_image?: string;
}

interface VoucherViewDialogProps {
  open: boolean;
  onClose: () => void;
  vouchers: Voucher[];
  selectedVoucherIndex: number | null;
}

const VoucherViewDialog: React.FC<VoucherViewDialogProps> = ({
  open,
  onClose,
  vouchers,
  selectedVoucherIndex,
}) => {
  const {t} =useTranslation();
  const voucher =
    selectedVoucherIndex !== null ? vouchers[selectedVoucherIndex] : null;

  return (
    <CustomDialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={onClose}
      title={
        <>
          {t("selfValidation.EditVouchersDialog.ViewVoucher")}{" "}
          {selectedVoucherIndex !== null ? `#${selectedVoucherIndex + 1}` : ""}
          {voucher?.file_name && ` - ${voucher.file_name}`}
        </>
      }
      content={
        voucher ? (
          <InvoiceVisualization
            image={voucher.file_image}
            filename={voucher.file_name || ""}
          />
        ) : null
      }
    />
  );
};

export default VoucherViewDialog;
