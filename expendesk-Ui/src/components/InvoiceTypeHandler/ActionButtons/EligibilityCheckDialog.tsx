import React, { useState, useEffect } from 'react';
import CustomDialog from '../../Dialog/CustomDialog';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface';
import SelfValidationDialogContent from './SelfValidationDialogContent/SelfValidationDialogContent';
import { InvoiceFIlter } from '../../../intefaces/InvoiceDateCategoryFilterInterface';
import { TripData } from '../../../intefaces/TripDataInterface';


interface EligibilityCheckDialogProps {
  open: boolean;
  onClose: () => void;
  validationResponse: any[]; // update type based on actual data
  source: 'submit' | 'self' | null;
  onSubmitCalledChange?: (value: boolean) => void;
  currentData: VoucherExtractedData[];
  onAlert?: (type: 'success' | 'error', message: string) => void;
  onVoucherClick: (vouchers: VoucherExtractedData[]) => void;
  onLiquorVoucherClick: (liquorVouchers: VoucherExtractedData[]) => void;
  onDuplicateVoucherClick: (duplicateVouchers: VoucherExtractedData[]) => void;
  onFilterCriteriaChange: (criteria: InvoiceFIlter) => void;
  tripData?: TripData;
  onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
  onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;

}

const EligibilityCheckDialog: React.FC<EligibilityCheckDialogProps> = ({ open,
  onClose,
  validationResponse,
  source,
  onSubmitCalledChange,
  currentData,
  onAlert,
  onVoucherClick,
  onLiquorVoucherClick,
  onFilterCriteriaChange,
  onDuplicateVoucherClick,
  tripData,
  onEligibilityCheckResponse,
  onDraftSaved
}) => {

  const [submitCalled, setSubmitCalled] = useState(false);


  useEffect(() => {
    if (onSubmitCalledChange) {
      onSubmitCalledChange(submitCalled);
    }
  }, [submitCalled, onSubmitCalledChange]);

  const handleAlert = (type: 'success' | 'error', message: string) => {

    if (onAlert) {
      onAlert(type, message);
    }
  };

  return (
    <CustomDialog
      open={open}
      onClose={(event, reason) => {
        if (reason !== 'backdropClick') {
          onClose();
        }
      }}
      disableEscapeKeyDown
      contentSx={{
        overflowY: {
          xs: 'auto',   
          md: 'auto',
          lg: 'auto'    
        },
        padding: '10px 24px',
        maxHeight: '90vh',
      }}

      content={

        <SelfValidationDialogContent
          data={validationResponse ?? []}
          onClose={onClose}
          source={source}
          currentData={currentData}
          onAlert={handleAlert}
          onVoucherClick={onVoucherClick}
          onLiquorVoucherClick={onLiquorVoucherClick}
          onDuplicateVoucherClick={onDuplicateVoucherClick}
          onFilterCriteriaChange={onFilterCriteriaChange}
          tripData={tripData}
          onEligibilityCheckResponse={onEligibilityCheckResponse}
          onDraftSaved={onDraftSaved}
        />

      }

      maxWidth="xl"

    />
  );
};

export default EligibilityCheckDialog;
