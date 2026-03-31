import React from "react";
import { Grid } from "@mui/material";
import { paymentModes, currencyOptions } from "../../../../config";
import ConveyanceDetailsFields from "./ConveyanceDetailsFields";
import CommonFormFields from "../Component/CommonFormFields";
import ConveyanceTypeFormat from "./ConveyanceTypeFormat";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";

import { useInvoiceForm } from "../useInvoiceForm";
import { InvoiceBaseFormProps } from "../../../../intefaces/InvoiceBaseFormProps";
import { useDateManagement } from "../useDateManagement ";
import InvoiceFormLayout from "../InvoiceFormLayout";


const InvoiceConveyanceForm: React.FC<InvoiceBaseFormProps> = ({
  data,
  currentComparisonResult,
  onFormDataChange,
  DateRangeConfig,
  from,
  fromSentBack,
  showBasicFieldsOnly = false,
  fromApproverSentBack,
  queriesPrev,
  queries,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  sendBackClaimed,
  handleClaimedAmountChange
}) => {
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
    departureDate, 
    arrivalDate, 
    handleDateChange 
  } = useDateManagement({
    initialDates: {
      invoice_date: data.invoice_date,
      departure_date: data.departure_date,
      arrival_date: data.arrival_date,
    },
    onDateUpdate: (fieldName, formattedDate) => {
      updateFormData({ [fieldName]: formattedDate });
    },
  });

  const handleConveyanceTypeChange = (updatedData: VoucherExtractedData) => {
    updateFormData(updatedData);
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
          onDateChange={handleDateChange("invoice_date")}
          paymentModes={paymentModes}
          currencyOptions={currencyOptions}
          DateRangeConfig={DateRangeConfig}
          from={from}
          fromSentBack={fromSentBack}
          showBasicFieldsOnly={showBasicFieldsOnly}
          fromApproverSentBack={fromApproverSentBack}
          sendBackClaimed={sendBackClaimed}
          handleClaimedAmountChange={handleClaimedAmountChange} currentComparisonResult={undefined}        />
      }
      specificFormFields={
        <ConveyanceDetailsFields
          formData={formData}
          departureDate={departureDate}
          arrivalDate={arrivalDate}
          onFieldChange={handleChange}
          onDateChange={handleDateChange}
          from={from}
          fromSentBack={fromSentBack}
          fromApproverSentBack={fromApproverSentBack}
        />
      }
      additionalContent={
        <Grid item xs={12} md={12}>
          <ConveyanceTypeFormat
            data={formData}
            is_submitted={formData.is_submitted}
            onChange={handleConveyanceTypeChange}
          />
        </Grid>
      }
    />
  );
};

export default InvoiceConveyanceForm;
