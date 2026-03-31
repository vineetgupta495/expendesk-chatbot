import React, { useState, useEffect } from 'react';
import { RadioGroup, FormControlLabel, Radio } from '@mui/material';
import CustomTextInputField from '../../../InputFields/InputTextField';
import CustomDropdown from '../../../InputFields/SelectDropDownField';
import CustomDatePicker from '../../../InputFields/InputDateField';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { GetExpenseType } from '../../../../server/api/getExpenseType';
import { useTheme } from '@mui/material/styles';
import { fieldConfig } from '../../../../config';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import AdvancePaymentDialog from './AdvancePaymentDialog';
import { GetEligibilityType } from '../../../../server/api/getEligibilityType';
import { useTranslation } from 'react-i18next';
import HighlightWrapper from './HighlightWrapper';
interface CommonFormFieldsProps {
  formData: VoucherExtractedData;
  currentComparisonResult: any;
  invoiceDate: Date | null;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleClaimedAmountChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDateChange: (date: Date | null) => void;
  paymentModes: Array<{ value: string; label: string }>;
  currencyOptions: Array<{ value: string; label: string }>;
  config?: typeof fieldConfig;
  DateRangeConfig: DateRangeConfig;
  isSubmitted?: string;
  from?: "ApprovervoucherView" | "other";
  fromSentBack?: boolean;
  showBasicFieldsOnly?: boolean;
  onAdvanceAmountChange?: (amount: number) => void;
  fromApproverSentBack?: boolean;
  sendBackClaimed?: any
}

const CommonFormFields: React.FC<CommonFormFieldsProps> = ({
  formData,
  currentComparisonResult,
  invoiceDate,
  onFieldChange,
  onDateChange,
  paymentModes,
  currencyOptions,
  config = fieldConfig,
  DateRangeConfig,
  from,
  fromSentBack,
  showBasicFieldsOnly = false,
  onAdvanceAmountChange,
  fromApproverSentBack = false,
  handleClaimedAmountChange,
  sendBackClaimed
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [invoiceTypes, setInvoiceTypes] = useState<any[]>([]);

  const isDisabled = formData?.is_submitted === "Y";
  const [selectedPaymentType, setSelectedPaymentType] = useState<string>('');
  const [advanceDialogOpen, setAdvanceDialogOpen] = useState<boolean>(false);

  const isFieldHighlighted = (fieldName: string): boolean => {
    if (!currentComparisonResult || !currentComparisonResult.different) return false;
    return currentComparisonResult.field_comparison_results?.[fieldName] === true;
  };

  // const fetchExpenseType = async () => {
  //   const response = await GetExpenseType();
  //   setInvoiceTypes(response.data);
  // };
const fetchExpenseType = async () => {
  const cached = sessionStorage.getItem("expenseTypes");
  if (cached) {
    setInvoiceTypes(JSON.parse(cached));
    return;
  }

  const response = await GetExpenseType();
  setInvoiceTypes(response.data);
  sessionStorage.setItem("expenseTypes", JSON.stringify(response.data));
};
  const fetchEligibilityList = async () => {
    const status = "V";
    try {
      await GetEligibilityType(status);
    } catch (error) {
      console.error("Failed to fetch employees", error);
    }
  };


  useEffect(() => {
    fetchExpenseType();
    fetchEligibilityList();
  }, []);


  useEffect(() => {
    if (formData.trip_id === null) {
      const paymentType =
        !formData.advance_amount || formData.advance_amount === 0
          ? 'personal_payment'
          : selectedPaymentType;

      setSelectedPaymentType(paymentType);


      onFieldChange({
        target: {
          name: 'payment_type',
          value: paymentType
        }
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  }, [formData.advance_amount, formData.trip_id]);

  useEffect(() => {
    if (formData.trip_id === null && formData.eligibility_type_id === null) {
      onFieldChange({
        target: {
          name: 'eligibility_type_id',
          value: 1
        }
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  }, [formData]);


  const tableRowStyle = {
    border: "1px solid #ccc",
    padding: "4px",
    color: theme.palette.secondary.main,
    fontSize: "14px",
  };

  const tableCellStyle = {
    border: "1px solid #ccc",
    padding: "4px",
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginBottom: '20px'
  };

  const renderField = (
    fieldName: keyof typeof config,
    label: string,
    component: JSX.Element
  ) => {

    const fieldSettings = config[fieldName] || {
      visible: true,
      required: false,
    };

    if (!fieldSettings.visible) {
      return null;
    }

    return (
      <tr>
        <td style={tableRowStyle}>
          {label} {fieldSettings.required ? "*" : ""}
        </td>
        <td style={tableCellStyle} colSpan={3}>
          {component}
        </td>
      </tr>
    );
  };

  // const basicFields = [
  //   'expense_type_id',
  //   'total_amount',
  //   'claimed_amount',
  //   'invoice_no',
  //   'merchant_name',
  //   'current_task_approved_amount',
  //   'approved_amount'
  //   // Spent At
  // ];
const basicFields = new Set<string>([
  'expense_type_id',
  'total_amount',
  'claimed_amount',
  'invoice_no',
  'merchant_name',
  'current_task_approved_amount',
  'approved_amount',
]);

  const shouldRenderField = (fieldName: keyof typeof config) => {
    if (showBasicFieldsOnly) {
      return basicFields.has(fieldName);
    }
    return true;
  };

  const handlePaymentTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const paymentType = event.target.value;
    setSelectedPaymentType(paymentType);

    if (paymentType === 'advance_return') {
      setAdvanceDialogOpen(true);
    } else {
      if (onAdvanceAmountChange) {
        onAdvanceAmountChange(0);
      }
      onFieldChange(event);
    }
  };
  const useLocalStorageState = (key: string, defaultValue: number) => {
    const [value, setValue] = useState<number>(() => {
      try {
        const item = localStorage.getItem(key);
        return item ? Number.parseInt(item, 10) : defaultValue;
      } 
      catch{
        return defaultValue;
      }
    });

    useEffect(() => {
      const handleStorageChange = (e?: CustomEvent) => {
        try {
          const item = localStorage.getItem(key);
          const newValue = item ? Number.parseInt(item, 10) : defaultValue;
          setValue(newValue);
        } catch {
          setValue(defaultValue);
        }
      };

      globalThis.addEventListener('localStorageChange', handleStorageChange as EventListener);

      return () => {
        globalThis.removeEventListener('localStorageChange', handleStorageChange as EventListener);
      };
    }, [key, defaultValue]);

    return value;
  };

  // In your component where the button is:
  const activeTab = useLocalStorageState('tabbedQueryViewer_activeTab', 0);


  const handleAdvanceAmountConfirm = (amount: number) => {

    if (onAdvanceAmountChange) {
      onAdvanceAmountChange(amount);
    }


    // const event = {
    //   target: {
    //     name: 'payment_type',
    //     value: 'advance_return'
    //   }
    // } as React.ChangeEvent<HTMLInputElement>;

    setSelectedPaymentType('advance_return');
    setAdvanceDialogOpen(false);
  };

  const handleAdvanceDialogClose = () => {
    setAdvanceDialogOpen(false);
  };

  console.log("Current Comparison Result in CommonFormFields:", currentComparisonResult);
  const isHotelInvoice = formData.invoice_type === "Hotel";

  return (
    <>
      <table style={tableStyle}>
        <tbody>

          {!showBasicFieldsOnly && !fromSentBack && formData.trip_id === null && (
            <tr>
              <td style={tableRowStyle}>{t("invoiceTypehandler.commonFields.PaymentType")}</td>
              <td style={tableCellStyle} colSpan={3}>
                <RadioGroup
                  row
                  name="payment_type"
                  value={selectedPaymentType}
                  onChange={handlePaymentTypeChange}
                >
                  <FormControlLabel
                    value="advance_return"
                    control={
                      <Radio
                        disabled={
                          isDisabled ||
                          from === "ApprovervoucherView"
                        }
                      />
                    }
                    label={t("invoiceTypehandler.commonFields.AdvanceReturn")}
                    sx={{ mr: 4 }}
                  />
                  <FormControlLabel
                    value="personal_payment"
                    control={
                      <Radio
                        disabled={isDisabled || from === "ApprovervoucherView"}
                      />
                    }
                    label={t("invoiceTypehandler.commonFields.PersonalPayment")}
                  />
                </RadioGroup>
              </td>
            </tr>
          )}

          {shouldRenderField("expense_type_id") && renderField(
            "expense_type_id",
            t("invoiceTypehandler.commonFields.category"),
            <CustomDropdown
              label=""
              name="expense_type_id"
              value={formData.expense_type_id || ""}
              options={invoiceTypes
                //.filter(type => !(formData.trip_id === null && type.expense_type.toLowerCase() === "hotel"))
                .map((type) => ({
                  label: type.expense_type,
                  value: type.expense_type_id,
                }))}
              onChange={onFieldChange}
              required={config.expense_type_id?.required}
              fullWidth
              disabled={isDisabled || fromSentBack || fromApproverSentBack}
            />
          )}


          {shouldRenderField("total_amount") && renderField(
            "total_amount",
            t("invoiceTypehandler.commonFields.Amount"),
            <HighlightWrapper
              fieldName="total_amount"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="total_amount"
                // value={formData.total_amount}
              value={Number(formData.total_amount) === -1 ? 0 : formData.total_amount}
                
                onChange={onFieldChange}
                required={config.total_amount?.required}
                type="number"
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          )}

          <tr>
            <td style={tableRowStyle}>{t("invoiceTypehandler.commonFields.InvoiceDate")}*</td>
            <td style={tableCellStyle} colSpan={3}>
              <HighlightWrapper
                fieldName="invoice_date"
                isFieldHighlighted={isFieldHighlighted}
              >
                <CustomDatePicker
                  label=""
                  value={invoiceDate}
                  onChange={onDateChange}
                  required
                  format="dd-MM-yyyy"
                  dateRangeConfig={DateRangeConfig}
                  disabled={isDisabled || fromSentBack || fromApproverSentBack}
                />
              </HighlightWrapper>
            </td>
          </tr>
          {shouldRenderField("claimed_amount") && fromSentBack && renderField(
            "claimed_amount",
            t("invoiceTypehandler.commonFields.AmountClaimed"),
            <HighlightWrapper
              fieldName="claimed_amount"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="claimed_amount"
                value={sendBackClaimed}
                onChange={handleClaimedAmountChange}
                type="number"
                fullWidth
                disabled={isDisabled}
              />
            </HighlightWrapper>
          )}

          {shouldRenderField("claimed_amount") && !fromSentBack && renderField(
            "claimed_amount",
            t("invoiceTypehandler.commonFields.AmountClaimed"),
            <HighlightWrapper
              fieldName="claimed_amount"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="claimed_amount"
                // value={formData.claimed_amount}
              value={Number(formData.claimed_amount) === -1 ? 0 : formData.claimed_amount}
                
                onChange={onFieldChange}
                required={config.claimed_amount?.required}
                type="number"
                fullWidth
                disabled={isDisabled || fromApproverSentBack}
              />
            </HighlightWrapper>
          )}


          {fromApproverSentBack && shouldRenderField("approved_amount") && renderField(
            "approved_amount",
            t("invoiceTypehandler.commonFields.ApproveAmount"),
            <CustomTextInputField
              label=""
              name={isHotelInvoice ? "approved_amount" : "current_task_approved_amount"}
              value={
          isHotelInvoice
            ? formData.approved_amount
            : formData.current_task_approved_amount
        }
              onChange={onFieldChange}
              required={config.approved_amount?.required}
              type="number"
              fullWidth
              disabled={isDisabled || activeTab === 1}
            />
          )}


          {/* Invoice Number */}
          {formData.file_image && shouldRenderField("invoice_no") && renderField(
            "invoice_no",
            t("invoiceTypehandler.commonFields.InvoiceNumber"),
            <HighlightWrapper
              fieldName="invoice_no"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="invoice_no"
                value={formData.invoice_no}
                onChange={onFieldChange}
                required={config.invoice_no?.required}
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          )}

          {/* Merchant Name (Spent At) */}
          {shouldRenderField("merchant_name") && renderField(
            "merchant_name",
            t("invoiceTypehandler.commonFields.SpentAt"),
            <HighlightWrapper
              fieldName="merchant_name"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="merchant_name"
                value={formData.merchant_name}
                onChange={onFieldChange}
                required={config.merchant_name?.required}
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          )}

          {/* SGST Amount - Only show if not in basic mode */}
          {formData.file_image && !showBasicFieldsOnly && shouldRenderField("sgst_amount") && renderField(
            "sgst_amount",
            t("invoiceTypehandler.commonFields.SGSTAmount"),
            <CustomTextInputField
              label=""
              name="sgst_amount"
              // value={formData.sgst_amount}
              value={Number(formData.sgst_amount) === -1 ? 0 : formData.sgst_amount}
 
              onChange={onFieldChange}
              type="number"
              fullWidth
              disabled={isDisabled || fromSentBack || fromApproverSentBack}
              disableErrorHighlight
            />
          )}

          {/* CGST Amount - Only show if not in basic mode */}
          {formData.file_image && !showBasicFieldsOnly && shouldRenderField("cgst_amount") && renderField(
            "cgst_amount",
            t("invoiceTypehandler.commonFields.CGSTAmount"),
            <CustomTextInputField
              label=""
              name="cgst_amount"
              // value={formData.cgst_amount}
              value={Number(formData.cgst_amount) === -1 ? 0 : formData.cgst_amount}
              onChange={onFieldChange}
              type="number"
              fullWidth
              disabled={isDisabled || fromSentBack || fromApproverSentBack}
              disableErrorHighlight
            />
          )}

          {/* Currency - Only show if not in basic mode */}
          {!showBasicFieldsOnly && shouldRenderField("currency") && renderField(
            "currency",
            t("invoiceTypehandler.commonFields.Currency"),
            <CustomDropdown
              label=""
              name="currency"
              value={formData.currency}
              options={currencyOptions}
              onChange={onFieldChange}
              required={config.currency?.required}
              fullWidth
              disabled={isDisabled || fromSentBack || fromApproverSentBack}
            />
          )}

          {/* Payment Mode - Only show if not in basic mode */}
          {!showBasicFieldsOnly && shouldRenderField("payment_mode") && renderField(
            "payment_mode",
            t("invoiceTypehandler.commonFields.PaymentMode"),
            <CustomDropdown
              label=""
              name="payment_mode"
              value={formData.payment_mode}
              options={paymentModes}
              onChange={onFieldChange}
              required={config.payment_mode?.required}
              fullWidth
              disabled={isDisabled || fromSentBack || fromApproverSentBack}
            />
          )}

        </tbody>
      </table >
      <AdvancePaymentDialog
        open={advanceDialogOpen}
        onClose={handleAdvanceDialogClose}
        onConfirm={handleAdvanceAmountConfirm}
        initialAmount={formData.advance_amount || 0}
        isDisabled={isDisabled || from === "ApprovervoucherView"}
      />
    </>
  );
};

export default CommonFormFields;