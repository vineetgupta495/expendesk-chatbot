import React from 'react';
import { Grid } from '@mui/material';
import CustomTextInputField from '../../../InputFields/InputTextField';
import CustomDatePicker from '../../../InputFields/InputDateField';
import CustomDropdown from '../../../InputFields/SelectDropDownField';
// import { HotelLineItems, VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { format } from 'date-fns';
import { billTypeOptions } from '../../../../config';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import { parseInitialDate } from '../../../utis/dateParsingmethod';
import { useTranslation } from 'react-i18next';
// import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { generateCheckinCheckoutDateRangeConfig } from '../../../utis/generateDateRangeConfig';
import { HotelLineItems, VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';

export interface HotelLineItemFormatProps {
  data: HotelLineItems;
  onFieldChange: (field: keyof HotelLineItems, value: any) => void;
  onBillTypeChange?: (newBillType: string, oldItem: HotelLineItems) => void;
  index: number;
  is_submitted?: string
  DateRangeConfig: DateRangeConfig;
  from?: 'ApprovervoucherView' | 'other';
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean; // New prop to indicate if the content is viewed by an approver
  data1: VoucherExtractedData;
  currentComparisonResult?:any
}

const HotelLineItemFormat: React.FC<HotelLineItemFormatProps> = ({
  data,
  onFieldChange,
  onBillTypeChange,
  is_submitted,
  fromSentBack,
  fromApproverSentBack,
  data1
}) => {
  const isDisabled = is_submitted === "Y";
  const { t } = useTranslation()



  const dateRangeConfig = generateCheckinCheckoutDateRangeConfig(data1);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Special handling for bill_type changes
    if (name === 'bill_type' && value !== data.bill_type && onBillTypeChange) {
      onBillTypeChange(value, data);
    } else {
      onFieldChange(name as keyof HotelLineItems, value);
    }
  };

  const handleDateChange = (date: Date | null) => {
    const formattedDate = date ? format(date, 'yyyy-MM-dd') : null;
    onFieldChange('item_date', formattedDate);
  };


  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={6}>
        <CustomDropdown
          name="bill_type"
          label={t("hotelLineItem.BillType")}
          value={data.bill_type || ''}
          onChange={handleChange}
          options={billTypeOptions}
          required
          fullWidth
          disabled={isDisabled || fromSentBack || fromApproverSentBack}

        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomTextInputField
          name="description"
          label={t("hotelLineItem.ServiceDescription")}
          value={data.description || ''}
          onChange={handleChange}
          fullWidth
          required
          disabled={isDisabled || fromSentBack || fromApproverSentBack}

        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomTextInputField
          name="amount"
          label={t("hotelLineItem.Amount")}
          value={data.amount || ''}
          onChange={handleChange}
          fullWidth
          required
          type="number"
          disabled={
              isDisabled || 
              fromSentBack || 
              fromApproverSentBack || 
              (data.voucher_detail_id !== 0)  // Simplified: true if extracted (voucher_detail_id > 0), false if new (voucher_detail_id === 0)
            }
          //disabled
          // disabled={isDisabled || fromSentBack || fromApproverSentBack}

        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomTextInputField
          name="cgst_amount"
          label={t("hotelLineItem.CGSTAmount")}
          value={data.cgst_amount || ''}
          onChange={handleChange}
          fullWidth
          type="number"
          disabled={
              isDisabled || 
              fromSentBack || 
              fromApproverSentBack || 
              (data.voucher_detail_id !== 0)  // Simplified: true if extracted (voucher_detail_id > 0), false if new (voucher_detail_id === 0)
            }
          //disabled
          // disabled={isDisabled || fromSentBack || fromApproverSentBack}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomTextInputField
          name="claimed_amount"
          label={t("hotelLineItem.ClaimedAmount")}
          value={data.claimed_amount || ''}
          onChange={handleChange}
          fullWidth
          type="number"
          disabled={
              isDisabled || 
              fromSentBack || 
              fromApproverSentBack || 
              (data.voucher_detail_id !== 0)  // Simplified: true if extracted (voucher_detail_id > 0), false if new (voucher_detail_id === 0)
            }
          //disabled
        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomTextInputField
          name="sgst_amount"
          label={t("hotelLineItem.SGSTAmount")}
          value={data.sgst_amount || ''}
          onChange={handleChange}
          fullWidth
          type="number"
          disabled={
              isDisabled || 
              fromSentBack || 
              fromApproverSentBack || 
              (data.voucher_detail_id !== 0)  // Simplified: true if extracted (voucher_detail_id > 0), false if new (voucher_detail_id === 0)
            }
          //disabled
          // disabled={isDisabled || fromSentBack || fromApproverSentBack}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={6}>
        <CustomDatePicker
          label={t("hotelLineItem.ItemDate")}
          value={parseInitialDate(data.item_date)}
          onChange={handleDateChange}
          format="dd-MM-yyyy"
          required
          dateRangeConfig={dateRangeConfig}
          disabled={isDisabled || fromSentBack || fromApproverSentBack}
        />
      </Grid>
    </Grid>
  );
};

export default HotelLineItemFormat;