import React from "react";
import { Box } from "@mui/material";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../intefaces/DateRangeInterface";
import SubmitValidationComponent from "./ActionButtons/Submit/Submit";
import SelfValidationComponent from "./ActionButtons/SelfValidation/SelfValidation";
import SaveAsDraftComponent from "./ActionButtons/SaveAsDraft/SaveAsDraft";
import DeleteInvoiceComponent from "./ActionButtons/Delete/DeleteInvoice";
import { TripData } from "../../intefaces/TripDataInterface";
import ReSubmitButton from "./ActionButtons/Resubmit/Resubmit";
import DeleteSubmitButton from "./ActionButtons/DeleteSubmitted/DeleteSubmitted";
import { QueryItem } from "../../pages/Dashboard/components/QueryViewer";


interface ActionButtonsComponentProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  DateRangeConfig: DateRangeConfig;
  isDisableActionButtons: boolean;
  isEligibleForSubmission: boolean;
  onAlert: (type: 'success' | 'error', message: string) => void;
  onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;
  onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
  onDataUpdate?: (updatedData: VoucherExtractedData[]) => void;
  tripData?: TripData;
  fromSentBack?: boolean;

  // Add these:
  queries?: QueryItem[];
  answer?: string;
  onResubmitSuccess?: () => void;
  sendBackClaimed?:any
}

const ActionButtonsComponent: React.FC<ActionButtonsComponentProps> = ({
  currentData,
  currentIndex,
  DateRangeConfig,
  isDisableActionButtons,
  isEligibleForSubmission,
  tripData,
  onAlert,
  onDraftSaved,
  onEligibilityCheckResponse,
  onDataUpdate,
  fromSentBack = false,
  sendBackClaimed,
  // Add these:
  queries,
  answer,
  onResubmitSuccess
}) => {

  if (isDisableActionButtons) {
    if (fromSentBack) {
      return (
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          position: 'relative',
        }}>

          <ReSubmitButton
            currentData={currentData}
            currentIndex={currentIndex}
            queries={queries}
            answer={answer}
            sendBackClaimed={sendBackClaimed}
            onSuccess={onResubmitSuccess}
          />
          <DeleteSubmitButton
            currentData={currentData}
            currentIndex={currentIndex}
            onSuccess={onResubmitSuccess}
            queries={queries}
          />
        </Box>
      )
    }
    else
      return null;
  }

  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      position: 'relative',
    }}>

      <DeleteInvoiceComponent
        currentData={currentData}
        currentIndex={currentIndex}
        onAlert={onAlert}
        onDraftSaved={onDraftSaved}
        onDataUpdateAfterDelete={(updatedData) => {

          if (onDataUpdate) {
            onDataUpdate(updatedData);
          }
          // Optionally handle data update after delete
        }}
      />
      <SaveAsDraftComponent
        currentData={currentData}
        currentIndex={currentIndex}
        onAlert={onAlert}
        onDraftSaved={onDraftSaved}
      />

      <SubmitValidationComponent
        currentData={currentData}
        currentIndex={currentIndex}
        onAlert={onAlert}
        DateRangeConfig={DateRangeConfig}
        isEligibleForSubission={isEligibleForSubmission}
        tripData={tripData}
        onDraftSaved={onDraftSaved}
        onEligibilityCheckResponse={(response) => {

          onEligibilityCheckResponse(response, 'submit');
        }}
      />

      <SelfValidationComponent
        currentData={currentData}
        currentIndex={currentIndex}
        onAlert={onAlert}
        DateRangeConfig={DateRangeConfig}
        onDraftSaved={onDraftSaved}
        onEligibilityCheckResponse={(response) => {

          onEligibilityCheckResponse(response, 'self');
        }}
      />
    </Box>
  );
};

export default ActionButtonsComponent;