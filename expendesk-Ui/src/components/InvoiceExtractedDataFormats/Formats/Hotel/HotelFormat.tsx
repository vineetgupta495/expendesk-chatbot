import React from "react";
import { Grid, Typography } from "@mui/material";
import { HotelLineItems } from "../../../../intefaces/InvoiceTypeInterface";
import { paymentModes, currencyOptions } from "../../../../config";
import HotelLineItemsList from "./HotelLineItems";
import CommonFormFields from "../Component/CommonFormFields";
import HotelFormFields from "./HotelSpecificFields";
import { useTranslation } from "react-i18next";
import { useInvoiceForm } from "../useInvoiceForm";
import { InvoiceBaseFormProps } from "../../../../intefaces/InvoiceBaseFormProps";
import { useDateManagement } from "../useDateManagement ";
import InvoiceFormLayout from "../InvoiceFormLayout";


const InvoiceHotelForm: React.FC<InvoiceBaseFormProps> = ({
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
  handleClaimedAmountChange,
  currentComparisonResult
}) => {
  const { t } = useTranslation();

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
    checkinDate, 
    checkoutDate, 
    handleDateChange 
  } = useDateManagement({
    initialDates: {
      invoice_date: data.invoice_date,
      check_in_date: data.check_in_date,
      check_out_date: data.check_out_date,
    },
    onDateUpdate: (fieldName, formattedDate) => {
      updateFormData({ [fieldName]: formattedDate });
    },
  });

  // Initialize service_breakage with default item if empty
  React.useEffect(() => {
    if (!formData.service_breakage || formData.service_breakage.length === 0) {
      const defaultItem: HotelLineItems = {
        voucher_detail_id: 0,
        bill_type: 'accommodation',
        item: null,
        description: '',
        item_date: '',
        amount: '0',
        claimed_amount: '0',
        gst_amount: null,
        cgst_amount: '0',
        sgst_amount: '0',
        sgst_format: '0',
        cgst_format: '0',
        sac_code: '',
        is_liquor: null,
        service_type: '',
        id: `temp-${Date.now()}-${Math.random()}`,
        date_format: '',
        amount_format: '0',
        is_deleted: "N",
        old_claimed_amount: "0",
        expense_type_id: 0,
        current_task_approved_amount: '0',
        task_id: '', 
        approved_amount: '0'
      };
      updateFormData({ service_breakage: [defaultItem] });
    }
  }, []); // Run only once on mount

  const handleHotelLineItemsChange = (updatedItems: HotelLineItems[]) => {
    updateFormData({ service_breakage: updatedItems });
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
          handleClaimedAmountChange={handleClaimedAmountChange}
          currentComparisonResult={currentComparisonResult}
        />
      }
      specificFormFields={
        <HotelFormFields
          formData={formData}
          checkindate={checkinDate}
          checkoutdate={checkoutDate}
          onFieldChange={handleChange}
          onDateChange={handleDateChange}
          DateRangeConfig={DateRangeConfig}
          from={from}
          fromSentBack={fromSentBack}
          fromApproverSentBack={fromApproverSentBack}
          currentComparisonResult={currentComparisonResult}
        />
      }
      additionalContent={
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            {t("hotelLineItem.LineItems")}
          </Typography>
          <HotelLineItemsList
            data={formData.service_breakage || []}
            onChange={handleHotelLineItemsChange}
            is_submitted={formData.is_submitted}
            DateRangeConfig={DateRangeConfig}
            from={from}
            fromSentBack={fromSentBack}
            fromApproverSentBack={fromApproverSentBack}
            data1={formData}
            currentComparisonResult={currentComparisonResult}
          />
        </Grid>
      }
    />
  );
};

export default InvoiceHotelForm;