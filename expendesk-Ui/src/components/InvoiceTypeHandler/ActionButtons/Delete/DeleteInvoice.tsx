import React, { useState } from 'react';
import { Button } from '@mui/material';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import CustomAlert from '../../../Alert/CustomAlert';
import LoadingBackdrop from '../../../Loader/Loader';
import { VoucherSaveService } from '../service/VoucherSaveService';
import DeleteForeverTwoToneIcon from '@mui/icons-material/DeleteForeverTwoTone';
import ConfirmInvDeleteDialog from './InvDeleteConfirmDeleteDialog';
import { useTranslation } from 'react-i18next';

interface DeleteInvoiceProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert: (type: 'success' | 'error', message: string) => void;
  onDraftSaved?: (responses: { index: number; data: VoucherExtractedData }[]) => void;
  onDataUpdateAfterDelete?: (updatedData: VoucherExtractedData[]) => void;
}

const DeleteInvoiceComponent: React.FC<DeleteInvoiceProps> = ({
  currentData,
  currentIndex,
  onAlert,
  onDraftSaved,
  onDataUpdateAfterDelete
}) => {
  const { t } = useTranslation();
  const [isLoading, setIsloading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false); // 👈 dialog state
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    open: false,
    type: 'success',
    message: '',
  });



 const handleDeleteDraft = async () => {
  setDialogOpen(false);

  const voucher = currentData[currentIndex];
  console.log("Deleting voucher:", voucher);

  if (Number(voucher.voucher_id) === -1) {
    const newData = currentData.filter((_, index) => index !== currentIndex);
    onDataUpdateAfterDelete?.(newData);
    onAlert('success', `Invoice ${currentIndex + 1} deleted successfully`);
    return;
  }

  // 🔴 BACKEND DELETE (only if voucher_id > 0)
  setIsloading(true);

  const saveService = new VoucherSaveService((type, message) => {
    if (type === 'success') {
      onAlert(type, message);
    }
  });

  try {
    const result = await saveService.saveUnsubmittedDrafts(
      [voucher],
      true,
      "Y"
    );

    if (result && typeof result === 'object' && 'responses' in result) {
      const newData = currentData.filter((_, index) => index !== currentIndex);
      onDataUpdateAfterDelete?.(newData);
    }
  } finally {
    setIsloading(false);
  }
};

  

  return (
    <>
      <LoadingBackdrop open={isLoading} />

      <span>
        <Button
          variant="outlined"
          onClick={() => setDialogOpen(true)} 
          color="error"
          startIcon={<DeleteForeverTwoToneIcon />}
          size="small"
        >
         {t('invoiceTypehandler.button.deleteInvoice')} {currentIndex + 1}
        </Button>
      </span>

      <ConfirmInvDeleteDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleDeleteDraft}
        invoiceIndex={currentIndex}
      />

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
    </>
  );
};

export default DeleteInvoiceComponent;
