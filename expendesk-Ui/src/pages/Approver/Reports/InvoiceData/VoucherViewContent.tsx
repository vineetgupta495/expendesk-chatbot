import React from 'react';
import {Typography } from '@mui/material';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import InvoiceTypeHandler from '../../../../components/InvoiceTypeHandler/InvoiceTypeHandler';
import { generateInvoiceDateRangeConfig } from '../../../../components/utis/generateDateRangeConfig';

interface VoucherViewContentProps {
  data: VoucherExtractedData;
  fromSentBack?: boolean; 
}

const VoucherViewContent: React.FC<VoucherViewContentProps> = ({ data,fromSentBack }) => {
  if (!data) {
    return <Typography>No data available</Typography>;
  }

  return (
    <>

    <InvoiceTypeHandler 
        stateData={[data]}
        DateRangeConfig={generateInvoiceDateRangeConfig(null)}
        isDisableActionButtons={true}
        tripData={undefined}
        showfilterbar={false}
        showNavigation= {false}
        fromSentBack={fromSentBack}
        showBasicFieldsOnly={true}
    />
    </>

  );
};

export default VoucherViewContent;
