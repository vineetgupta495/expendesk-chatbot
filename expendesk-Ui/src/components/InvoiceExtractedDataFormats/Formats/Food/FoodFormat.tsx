import React from "react";
import { Grid } from "@mui/material";
import { paymentModes, currencyOptions } from "../../../../config";
import CommonFormFields from "../Component/CommonFormFields";
import LiquorItemsList from "./LiquorItemsFormat";
import { InvoiceBaseFormProps } from "../../../../intefaces/InvoiceBaseFormProps";
import { useInvoiceForm } from "../useInvoiceForm";
import { useDateManagement } from "../useDateManagement ";
import InvoiceFormLayout from "../InvoiceFormLayout";


const InvoiceFoodForm: React.FC<InvoiceBaseFormProps> = ({
  data,
  onFormDataChange,
  DateRangeConfig,
  from,
  fromSentBack,
  showBasicFieldsOnly = false,
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  fromApproverSentBack,
  sendBackClaimed,
  handleClaimedAmountChange
}) => {
  // Use custom hooks
  const { 
    formData, 
    handleChange, 
    updateFormData, 
    alert, 
    setAlert 
  } = useInvoiceForm({ 
    data, 
    onFormDataChange 
  });

  const { 
    invoiceDate, 
    handleSingleDateChange 
  } = useDateManagement({
    initialDates: {
      invoice_date: data.invoice_date,
    },
    onDateUpdate: (fieldName, formattedDate) => {
      updateFormData({ [fieldName]: formattedDate });
    },
  });

  const handleAdvanceAmountChange = (amount: number) => {
    updateFormData({ advance_amount: amount });
  };

  return (
    <InvoiceFormLayout
      formData={formData}
      alert={alert}
      onAlertClose={() => setAlert({ ...alert, open: false })}
      showBasicFieldsOnly={showBasicFieldsOnly}
      fromSentBack={fromSentBack}
      fromApproverSentBack={fromApproverSentBack}
      fromSubmitter={fromSubmitter}
      queries={queries}
      queriesPrev={queriesPrev}
      tripName={tripName}
      answer={answer}
      onAnswerChange={onAnswerChange}
      isQueryFetchComplete={isQueryFetchComplete}
      onSend={onSend}
      onRemarksSubmit={(remarks) => updateFormData({ remarks })}
      commonFormFields={
        <CommonFormFields
          formData={formData}
          invoiceDate={invoiceDate}
          onFieldChange={handleChange}
          onDateChange={(newValue) => handleSingleDateChange("invoice_date", newValue)}
          paymentModes={paymentModes}
          currencyOptions={currencyOptions}
          DateRangeConfig={DateRangeConfig}
          from={from}
          sendBackClaimed={sendBackClaimed}
          fromSentBack={fromSentBack}
          fromApproverSentBack={fromApproverSentBack}
          showBasicFieldsOnly={showBasicFieldsOnly}
          onAdvanceAmountChange={handleAdvanceAmountChange}
          handleClaimedAmountChange={handleClaimedAmountChange} currentComparisonResult={undefined}        />
      }
      additionalContent={
        data.liquor_items && data.liquor_items.length > 0 ? (
          <Grid item xs={12}>
            <LiquorItemsList items={data.liquor_items} />
          </Grid>
        ) : null
      }
    />
  );
};

export default InvoiceFoodForm;