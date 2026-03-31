import React, { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import CustomAlert from '../../../Alert/CustomAlert';
import LoadingBackdrop from '../../../Loader/Loader';
import { VoucherSaveService } from '../service/VoucherSaveService';
import { useTranslation } from 'react-i18next';
import { useInvalidateVoucherCount, useVoucherCount } from '../../../../layouts/hooks/useVoucherCount';
import CustomDialog from '../../../Dialog/CustomDialog';
import { AccessTimeFilled, AccessTimeFilledOutlined } from '@mui/icons-material';

interface SaveAsDraftProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert: (type: 'success' | 'error', message: string) => void;
  onDraftSaved?: (responses: { index: number; data: VoucherExtractedData }[]) => void;
}

const SaveAsDraftComponent: React.FC<SaveAsDraftProps> = ({
  currentData,
  onAlert,
  onDraftSaved,
}) => {
  console.log("currentdata in saveas draft", currentData);
    const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);
 const { data: voucherCount } = useVoucherCount(); 
   const invalidateVoucherCount = useInvalidateVoucherCount();
const [limitDialogOpen, setLimitDialogOpen] = useState(false);
  const theme = useTheme();
  const { t } = useTranslation();
  const [isLoading, setIsloading] = useState(false);
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    open: false,
    type: 'success',
    message: '',
  });

const handleSaveAsDraft = async () => {
      // ✅ Count new vouchers being saved (negative IDs = not yet in DB)
    const newWithoutBillCount = currentData.filter(v => v.voucher_id <= 0).length;
    const liveWithoutBillCount = voucherCount?.withoutBillCount ?? 0;

    // 🚨 LIMIT CHECK — before doing anything
    if (liveWithoutBillCount + newWithoutBillCount > maxWithoutBill) {
      setLimitDialogOpen(true);
      return;
    }
    setIsloading(true);

  const saveService = new VoucherSaveService(
    (type, message) => {
      onAlert(type, message);
      setAlert({ open: true, type, message });
    }
  );

  try {
    const result = await saveService.saveUnsubmittedDrafts(currentData, true);

    if (result && typeof result === "object" && "responses" in result && onDraftSaved) {
      const resultData = result.responses;

      // ✅ Call onDraftSaved first
      onDraftSaved(resultData);
      invalidateVoucherCount(); 
    }
  } catch (error) {
    onAlert('error', 'Error occurred while saving drafts');
  } finally {
    setIsloading(false);
  }
};
  

  return (
    <>
      <LoadingBackdrop open={isLoading} />
      <span>
        <Button
          variant="contained"
          onClick={handleSaveAsDraft}
          sx={{
            backgroundColor: theme.palette.secondary.dark,
            '&:hover': {
              backgroundColor: theme.palette.secondary.dark,
            },
          }}
          size="small"
        >
          {t('invoiceTypehandler.button.saveAsDraft')}
        </Button>
      </span>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
            <CustomDialog
              open={limitDialogOpen}
              onClose={() => setLimitDialogOpen(false)}
              maxWidth="xs"
              fullWidth
              title={
                <AccessTimeFilled sx={{ color: "#d32f2f", fontSize: 32 }} />
              }
              content={
                <>
                  <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                    Upload Limit Exceeded
                  </Typography>
      
                  <Typography sx={{ color: "#555", mt: 1 }}>
                    You have reached the maximum limit for uploading invoices without bills.
                    Please contact your administrator or upgrade your plan to continue uploading.
                  </Typography>
                </>
              }
              actions={
                <Button
                  variant="contained"
                  onClick={() => setLimitDialogOpen(false)}
                  color="primary"
                >
                  OK
                </Button>
              }
            />
    </>
  );
};

export default SaveAsDraftComponent;
