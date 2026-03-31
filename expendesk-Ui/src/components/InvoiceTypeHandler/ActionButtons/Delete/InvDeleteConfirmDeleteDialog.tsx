import React from 'react';
import { Button } from '@mui/material';
import CustomDialog from '../../../Dialog/CustomDialog';
import { useTranslation } from 'react-i18next';

interface ConfirmDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  invoiceIndex: number;
}

const ConfirmInvDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
  open,
  onClose,
  onConfirm,
  invoiceIndex,
}) => {
  const { t } = useTranslation();
  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={t("selfValidation.EditVouchersDialog.ConfirmDelete")}
      maxWidth="xs"
      content={
        <div>
          {t("selfValidation.EditVouchersDialog.Areyousureyouwanttodeleteinvoice")} {invoiceIndex + 1}? {t("selfValidation.EditVouchersDialog.Thisactioncannotbeundone")}.
        </div>
      }
      actions={
        <>
          <Button onClick={onClose} color="primary">
            {t("selfValidation.EditVouchersDialog.Cancel")}
          </Button>
          <Button onClick={onConfirm} color="error">
            {t("selfValidation.EditVouchersDialog.ConfirmDelete")}
          </Button>
        </>
      }
    />
  );
};

export default ConfirmInvDeleteDialog;
