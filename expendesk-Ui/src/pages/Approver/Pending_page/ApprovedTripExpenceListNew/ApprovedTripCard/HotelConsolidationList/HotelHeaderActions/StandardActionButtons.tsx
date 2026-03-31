import React from 'react';
import { Tooltip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ActionButton from './ActionButton';
import QueryHistoryButton from './QueryHistory';
import { VoucherExtractedData } from '../../../../../../../intefaces/InvoiceTypeInterface';
import { useTranslation } from 'react-i18next';

interface StandardActionButtonsProps {
  onApprove: () => void;
  onReject: () => void;
  onQuery: () => void;
  onQuerySend: (queryMessage: string, nextConversation: any[], currentConversation: any[]) => void;
  disabled?: boolean;
  isQueried?: boolean;
  approvalDisabled?: boolean;
  tooltipMessage?: string;
  taskId: number;
  details: VoucherExtractedData;
  nextTaskId?: number;
  approvalAmount?: string;
  onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number, nextConversation: any[]) => void;
  isIconButtonDisabled?: boolean; // ✅ New prop to control disabled state of icon buttons
}

const StandardActionButtons: React.FC<StandardActionButtonsProps> = ({
  onApprove,
  onReject,
  onQuery,
  onQuerySend,
  disabled = false,
  isQueried = false,
  approvalDisabled = false,
  tooltipMessage = "Revert query to activate the actions",
  taskId,
  details,
  nextTaskId,
  approvalAmount,
  onSendApprover,
  isIconButtonDisabled
}) => {
console.log("disabled",disabled)
  const { t } = useTranslation()
  const approveButton = (
    <ActionButton
      variant="contained"
      color="success"
      label={t("common.button.Approve")}
      icon={<CheckCircleIcon />}
      onClick={onApprove}
      disabled={disabled || isQueried || approvalDisabled}
      maxWidth="130px"
    />
  );

  const rejectButton = (
    <ActionButton
      variant="contained"
      color="error"
      label={t("common.button.Reject")}
      icon={<CancelIcon />}
      onClick={onReject}
      disabled={disabled || isQueried || approvalDisabled}
      maxWidth="120px"
    />
  );

  // const queryButton = (
  //   <ActionButton
  //     variant="contained"
  //     color="warning"
  //     label={t("common.button.Query")}
  //     icon={<HelpOutlineIcon />}
  //     onClick={onQuery}
  //     disabled={disabled || isQueried}
  //     maxWidth="120px"
  //   />
  // );

  if (isQueried) {
    return (
      <>
        <Tooltip title={tooltipMessage} arrow>
          <span>{approveButton}</span>
        </Tooltip>
        <Tooltip title={tooltipMessage} arrow>
          <span>{rejectButton}</span>
        </Tooltip>
        {/* <Tooltip title={tooltipMessage} arrow>
          <span>{queryButton}</span>
        </Tooltip> */}
      </>
    );
  }

  return (
    <>
      {approveButton}
      {rejectButton}
      {/* {queryButton} */}
      <QueryHistoryButton
        taskId={taskId}
        nextTaskId={nextTaskId}
        details={details}
        onSend={onQuerySend}
        disabled={disabled || isIconButtonDisabled}
        approvalAmount={approvalAmount}
        onSendApprover={onSendApprover}
      />
    </>
  );
};

export default StandardActionButtons;
