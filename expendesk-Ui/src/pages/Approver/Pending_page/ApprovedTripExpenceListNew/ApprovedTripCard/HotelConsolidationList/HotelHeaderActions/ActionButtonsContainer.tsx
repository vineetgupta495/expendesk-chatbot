// components/ActionButtonsContainer.tsx
import React from 'react';
import { Box, Grid } from '@mui/material';
import StandardActionButtons from './StandardActionButtons';
import QueryActionButtons from './QueryActionButtons';
import { VoucherExtractedData } from '../../../../../../../intefaces/InvoiceTypeInterface';

interface ActionButtonsContainerProps {
  onApprove: () => void;
  onReject: () => void;
  onQuery: () => void;
  onRevertQuery: () => void;
  onShowQueryDetails: () => void;
  onQuerySend: (queryMessage: string, nextConversation: any[], currentConversation: any[]) => void; // ✅ FIXED - 3 parameters
  disabled?: boolean;
  expenseStatus: string;
  approvalDisabled?: boolean;
  taskId: number;
  details: VoucherExtractedData;
  nextTaskId?: number;
  approvalAmount?: string;
  onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number, nextConversation: any[]) => void;
}

const ActionButtonsContainer: React.FC<ActionButtonsContainerProps> = ({
  onApprove,
  onReject,
  onQuery,
  onRevertQuery,
  onShowQueryDetails,
  disabled = false,
  expenseStatus,
  approvalDisabled = false,
  taskId,
  details,
  nextTaskId,
  onQuerySend,
  approvalAmount,
  onSendApprover
}) => {
  const isQueried = expenseStatus === "Q";
  const isIconButtonDisabled = expenseStatus === "A" || expenseStatus === "X";
console.log("Expense Status in ActionButtonsContainer:", expenseStatus);
  return (
    <Grid item xs={12} sm={8} md={8} lg={9}>
      <Box sx={{ 
        display: 'flex', 
        gap: 1, 
        justifyContent: 'flex-end',
        flexWrap: 'wrap'
      }}>
        <StandardActionButtons
          onApprove={onApprove}
          onReject={onReject}
          onQuery={onQuery}
          disabled={disabled}
          isQueried={isQueried}
          approvalDisabled={approvalDisabled}
          taskId={taskId}
          nextTaskId={nextTaskId}
          details={details}
          onQuerySend={onQuerySend} // ✅ Now correctly typed with 3 parameters
          approvalAmount={approvalAmount}
          onSendApprover={onSendApprover}
          isIconButtonDisabled={isIconButtonDisabled} // ✅ Pass the disabled state to StandardActionButtons
        />
        <QueryActionButtons
          onRevertQuery={onRevertQuery}
          onShowQueryDetails={onShowQueryDetails}
          disabled={disabled}
          show={isQueried}
        />
      </Box>
    </Grid>
  );
};

export default ActionButtonsContainer;