import React from "react";
import Grid from "@mui/material/Grid";
import InvoiceVisualization from "../InvoiceViewer/InvoiceVisualization";
import InvoiceFoodForm from "../InvoiceExtractedDataFormats/Formats/Food/FoodFormat";
import InvoiceHotelForm from "../InvoiceExtractedDataFormats/Formats/Hotel/HotelFormat";
import InvoiceConveyanceForm from "../InvoiceExtractedDataFormats/Formats/Conveyance/ConveyanceFormat";
import InvoiceMiscForm from "../InvoiceExtractedDataFormats/Formats/MiscellaneousFormField";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../intefaces/DateRangeInterface";
import { QueryItem } from "../../pages/Dashboard/components/QueryViewer";

interface InvoiceFormRendererProps {
  formData: VoucherExtractedData;
  currentComparisonResult: any;
  isComingFromReviewed: boolean;
  onVoucherSaved: (voucherId: number) => void;
  onFormDataChange: (updatedData: VoucherExtractedData) => void;
  DateRangeConfig: DateRangeConfig
  from?: 'ApprovervoucherView' | 'other';
  fromSentBack?: boolean;
  showBasicFieldsOnly?: boolean;

  // Add these:
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  fromApprover?: boolean;
  fromApproverSentBack?: boolean; 
  sendBackClaimed?:any
  handleClaimedAmountChange?:(e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InvoiceFormRenderer: React.FC<InvoiceFormRendererProps> = ({
  formData,
  currentComparisonResult,
  isComingFromReviewed,
  onVoucherSaved,
  onFormDataChange,
  DateRangeConfig,
  from,
  fromSentBack,
  showBasicFieldsOnly = false,
  // Add these:
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  fromApprover,
  fromApproverSentBack,
  sendBackClaimed,
  handleClaimedAmountChange
}) => {
  if (!formData) return null;

  // Determine which form to render based on expense_type_id
  const renderForm = () => {
    switch (formData.expense_type_id) {
      case 2: // Food
        return (
          <InvoiceFoodForm
            data={formData}
            currentComparisonResult={currentComparisonResult}
            isComingFromReviewed={isComingFromReviewed}
            onVoucherSaved={onVoucherSaved}
            onFormDataChange={onFormDataChange}
            DateRangeConfig={DateRangeConfig}
            from={from}
            fromSentBack={fromSentBack} // Pass fromSentBack prop to the form
            showBasicFieldsOnly={showBasicFieldsOnly}
            sendBackClaimed={sendBackClaimed}
            handleClaimedAmountChange={handleClaimedAmountChange}

            // Pass the query-related props
            queries={queries}
            queriesPrev={queriesPrev}
            tripName={tripName}
            answer={answer}
            onAnswerChange={onAnswerChange}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={onSend}
            fromSubmitter={fromSubmitter}
            fromApprover={fromApprover}
            fromApproverSentBack={fromApproverSentBack}
          />
        );
      case 3: // Conveyance
        return (
          <InvoiceConveyanceForm
            data={formData}
            currentComparisonResult={currentComparisonResult}
            isComingFromReviewed={isComingFromReviewed}
            onVoucherSaved={onVoucherSaved}
            onFormDataChange={onFormDataChange}
            DateRangeConfig={DateRangeConfig}
            from={from}
            fromSentBack={fromSentBack} // Pass fromSentBack prop to the form
            showBasicFieldsOnly={showBasicFieldsOnly}
            fromApprover={fromApprover}
            fromApproverSentBack={fromApproverSentBack}
            queriesPrev={queriesPrev}
            queries={queries}
            tripName={tripName}
            answer={answer}
            onAnswerChange={onAnswerChange}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={onSend}
            fromSubmitter={fromSubmitter}
            sendBackClaimed={sendBackClaimed}
            handleClaimedAmountChange={handleClaimedAmountChange}
          />
        );
      case 1: // Hotel
        return (
          <InvoiceHotelForm
            data={formData}
            currentComparisonResult={currentComparisonResult}
            isComingFromReviewed={isComingFromReviewed}
            onVoucherSaved={onVoucherSaved}
            onFormDataChange={onFormDataChange}
            DateRangeConfig={DateRangeConfig}
            from={from}
            fromSentBack={fromSentBack} // Pass fromSentBack prop to the form
            showBasicFieldsOnly={showBasicFieldsOnly}

            queries={queries}
            queriesPrev={queriesPrev}
            tripName={tripName}
            answer={answer}
            onAnswerChange={onAnswerChange}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={onSend}
            fromSubmitter={fromSubmitter}
            fromApprover={fromApprover}
            fromApproverSentBack={fromApproverSentBack}
            sendBackClaimed={sendBackClaimed}
            handleClaimedAmountChange={handleClaimedAmountChange}
          />
        );
      default: // Miscellaneous or other types
        return (
          <InvoiceMiscForm
            data={formData}
            isComingFromReviewed={isComingFromReviewed}
            onVoucherSaved={onVoucherSaved}
            onFormDataChange={onFormDataChange}
            DateRangeConfig={DateRangeConfig}
            from={from}
            fromSentBack={fromSentBack} // Pass fromSentBack prop to the form
            showBasicFieldsOnly={showBasicFieldsOnly}

            queries={queries}
            queriesPrev={queriesPrev}
            tripName={tripName}
            answer={answer}
            onAnswerChange={onAnswerChange}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={onSend}
            fromSubmitter={fromSubmitter}
            fromApprover={fromApprover}
            fromApproverSentBack={fromApproverSentBack}
            sendBackClaimed={sendBackClaimed}
            handleClaimedAmountChange={handleClaimedAmountChange}
          />
        );
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        {renderForm()}
      </Grid>
      <Grid item xs={12} md={6}>
      <InvoiceVisualization
            image={formData.file_url}
            filename={formData.file_name}
          />
      </Grid>
    </Grid>
  );
};

export default InvoiceFormRenderer;