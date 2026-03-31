import React from 'react';
import { Typography } from '@mui/material';
import { VoucherExtractedData } from '../../intefaces/InvoiceTypeInterface';
import InvoiceTypeHandler from '../InvoiceTypeHandler/InvoiceTypeHandler';
import { generateInvoiceDateRangeConfig } from '../utis/generateDateRangeConfig';
import { QueryItem } from '../../pages/Dashboard/components/QueryViewer';

interface VoucherViewContentProps {
  data: VoucherExtractedData;
  fromSentBack?: boolean; 
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  onResubmitSuccess?: () => void;
  fromApprover?: boolean; 
  fromApproverSentBack?: boolean; 
}

const VoucherViewContent: React.FC<VoucherViewContentProps> = ({ 
  data,
  fromSentBack,
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  onResubmitSuccess,
  fromApprover,
  fromApproverSentBack
 }) => {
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

        // Add these:
        // Pass the query-related props
        queries={queries}
        queriesPrev={queriesPrev}
        tripName={tripName}
        answer={answer}
        onAnswerChange={onAnswerChange}
        isQueryFetchComplete={isQueryFetchComplete}
        onSend={onSend}
        fromSubmitter={fromSubmitter}
        onResubmitSuccess={onResubmitSuccess}
        fromApprover={fromApprover}
        fromApproverSentBack={fromApproverSentBack} // Pass fromApproverSentBack prop to the handler
    />
    </>

  );
};

export default VoucherViewContent;
