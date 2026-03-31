import React, { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import CustomAlert from '../../../Alert/CustomAlert';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import LoadingBackdrop from '../../../Loader/Loader';
import { useVoucherValidation } from '../hooks/useVoucherValidation';
import { VoucherSaveService } from '../service/VoucherSaveService';
import { useTranslation } from 'react-i18next';
import { useInvalidateVoucherCount, useVoucherCount } from '../../../../layouts/hooks/useVoucherCount';
import CustomDialog from '../../../Dialog/CustomDialog';
import { AccessTimeFilled } from '@mui/icons-material';

interface SaveProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert: (type: 'success' | 'error', message: string) => void;
  DateRangeConfig: DateRangeConfig;
  onEligibilityCheckResponse?: (response: any) => void;
  onDraftSaved?: (responses: { index: number; data: VoucherExtractedData }[]) => void;
}

const SelfValidationComponent: React.FC<SaveProps> = ({ currentData,
  onAlert,
  DateRangeConfig,
  onEligibilityCheckResponse,
  onDraftSaved }) => {
  const [isLoading, setIsloading] = useState(false)
  const [alert, setAlert] = useState<{ open: boolean; type: 'success' | 'error'; message: string }>({
    open: false,
    type: 'success',
    message: '',
  });
  const { t } = useTranslation();
  const { checkValidation } = useVoucherValidation(currentData, DateRangeConfig);
   const invalidateVoucherCount = useInvalidateVoucherCount(); 
   const { data: voucherCount } = useVoucherCount();
   const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);
  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
  const handleCheckEligibility = async () => {
     const unsubmittedNew = currentData.filter(
    v => v.is_submitted !== "Y" && v.voucher_id <= 0
  ).length;
  const liveWithoutBillCount = voucherCount?.withoutBillCount ?? 0;

  if (liveWithoutBillCount + unsubmittedNew > maxWithoutBill) {
    setLimitDialogOpen(true);
    return;
  }
    setIsloading(true);
    try {
      const { isValid, issues } = checkValidation();

      if (!isValid) {
        const errorMessage = 'Validation errors found:\n' + issues.map(issue => `- ${issue}`).join('\n');
        onAlert('error', errorMessage);
        return;
      }

      const unsubmittedVouchers = currentData.filter(item => item.is_submitted !== "Y");
 // ✅ Snapshot negative IDs from unsubmittedVouchers (matches the index saveUnsubmittedDrafts uses)
    const negativeIdsBeforeSave = new Set(
      unsubmittedVouchers
        .filter(v => v.voucher_id <= 0)
        .map(v => v.voucher_id)
    );
      const voucherService = new VoucherSaveService(onAlert, onEligibilityCheckResponse);
      const draftsSaved = await voucherService.saveUnsubmittedDrafts(unsubmittedVouchers, true);
      if (!draftsSaved) return;

      let draftresultArray: VoucherExtractedData[] = [];
      let draftResponse: { index: number; data: VoucherExtractedData }[] = [];

      if (draftsSaved && typeof draftsSaved === "object" && "responses" in draftsSaved) {
        draftResponse = draftsSaved.responses;

        draftResponse.forEach(item => {
          draftresultArray[item.index] = item.data;
        });
      }
      const processedVouchers = draftresultArray.map(item => {
        const processedServiceItems = item.service_breakage?.map(serviceItem => ({
          ...serviceItem,
          is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted
        })) || [];

        const processedLiquorItems = item.liquor_items?.map(liquorItem => ({
          ...liquorItem,
          is_deleted: "N"
        })) || [];

        return {
          ...item,
          is_deleted: "N",
          liquor_items: processedLiquorItems,
          service_breakage: processedServiceItems
        };
      });

      if (processedVouchers.length === 0) {
        onAlert('success', 'All vouchers are already submitted, nothing to check.');
        return;
      }

      const eligibilityResult = await voucherService.performEligibilityCheck(processedVouchers, true);

      if (eligibilityResult.success) {
        onAlert('success', 'All vouchers checked successfully!');
        onDraftSaved?.(draftResponse)
      // ✅ Check against unsubmittedVouchers[index], not currentData[index]
      const newWithoutBillCount = draftResponse.filter(({ index }) => {
        const originalVoucher = unsubmittedVouchers[index];
        return originalVoucher && negativeIdsBeforeSave.has(originalVoucher.voucher_id);
      }).length;

      if (newWithoutBillCount > 0) {
        invalidateVoucherCount();
      }
      }

    } catch (error) {
      onAlert('error', 'Error occurred while submitting vouchers');
    } finally {
      setIsloading(false);
    }
  };


  const validationStatus = checkValidation();

  return (
    <>
      <LoadingBackdrop open={isLoading} />
      <span>
        <Button
          variant="contained"
          onClick={handleCheckEligibility}
          color='secondary'
          size='small'
          title={!validationStatus.isValid
            ? validationStatus.issues.join('\n')
            : 'Submit vouchers'}
        >
          {t("invoiceTypehandler.button.selfValidation")}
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

export default SelfValidationComponent;