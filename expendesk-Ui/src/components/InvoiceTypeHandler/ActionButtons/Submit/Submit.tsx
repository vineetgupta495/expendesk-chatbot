import React, { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import CustomAlert from '../../../Alert/CustomAlert';
import SubmissionConfirmationDialog from './SubmissionConfirmationDialog';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import LoadingBackdrop from '../../../Loader/Loader';
import { useVoucherSubmission } from '../hooks/useVoucherSubmission';
import { useVoucherValidation } from '../hooks/useVoucherValidation';
import CustomTooltip from '../../../ToolTip/ToolTip';
import { TripData } from '../../../../intefaces/TripDataInterface';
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
  isEligibleForSubission: boolean,
  tripData?: TripData;
  onDraftSaved?: (responses: { index: number; data: VoucherExtractedData }[]) => void;
  skipValidationAndEligibilityCheck?: boolean;
}

const SubmitValidationComponent: React.FC<SaveProps> = ({
  currentData,
  onAlert,
  DateRangeConfig,
  onEligibilityCheckResponse,
  isEligibleForSubission,
  tripData,
  onDraftSaved,
}) => {
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string
  }>({
    open: false,
    type: 'success',
    message: '',
  });
  const { t } = useTranslation();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
const { data: voucherCount } = useVoucherCount();
const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);
  const [limitDialogOpen, setLimitDialogOpen] = useState(false);

   const invalidateVoucherCount = useInvalidateVoucherCount(); 

  const { checkValidation } = useVoucherValidation(currentData, DateRangeConfig);
  const { checkEligibilityAndPrepare, saveVouchers, isLoading } = useVoucherSubmission(
    currentData,
    DateRangeConfig,
    onAlert,
    onEligibilityCheckResponse,
    tripData
  );

  const validationStatus = checkValidation();

  const handleSubmitClick = async () => {
     const unsubmittedNew = currentData.filter(
    v => v.voucher_id <= 0
  ).length;
  const liveWithoutBillCount = voucherCount?.withoutBillCount ?? 0;

  if (liveWithoutBillCount + unsubmittedNew > maxWithoutBill) {
     setLimitDialogOpen(true);
    return;
  }
      // ✅ Snapshot BEFORE the async call changes anything
  const negativeIdsBeforeSave = new Set(
    currentData
      .filter(v => v.voucher_id <= 0)
      .map(v => v.voucher_id)
  );
    const {
      shouldShowDialog,
      draftresultArray,
      draftResponse
    } = await checkEligibilityAndPrepare();

    if (draftresultArray && draftresultArray.length > 0 && onDraftSaved) {
      onDraftSaved(draftResponse ?? [])
      // ✅ Check saved response DATA's original voucher_id, not index into currentData
    const newWithoutBillCount = (draftResponse ?? []).filter(({ data }) => {
      // data is the saved response — check if its draft_voucher_id was negative
      // OR check via the negativeIdsBeforeSave set using the returned voucher_id
      return data && negativeIdsBeforeSave.has(data.original_voucher_id as number);
    }).length;

    if (newWithoutBillCount > 0) {     
      invalidateVoucherCount();
    }

    } else {
      console.warn("draftresultArray is empty or undefined");
    }

    if (shouldShowDialog) {
      setConfirmDialogOpen(true);
    }
  };



  const handleConfirmSubmit = async () => {
    setConfirmDialogOpen(false);
    await saveVouchers();
  };

  const handleCancelSubmit = () => {
    setConfirmDialogOpen(false);
  };

  return (
    <>
      <LoadingBackdrop open={isLoading} />
      <span>
        {!isEligibleForSubission ? (
          <CustomTooltip title="You can submit the trip after Trip's end date">
            <span>
              <Button
                variant="contained"
                onClick={handleSubmitClick}
                color="primary"
                size="small"
                disabled
              >
                {t("invoiceTypehandler.button.submit")}
              </Button>
            </span>
          </CustomTooltip>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmitClick}
            color="primary"
            size="small"
            title={
              !validationStatus.isValid
                ? validationStatus.issues.join('\n')
                : 'Submit vouchers'
            }
            disabled={!validationStatus.isValid}
          >
            {t("invoiceTypehandler.button.submit")}
          </Button>
        )
        }
      </span>

      <SubmissionConfirmationDialog
        open={confirmDialogOpen}
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />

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

export default SubmitValidationComponent;