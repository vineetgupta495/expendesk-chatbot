import React from 'react';
import { useTheme } from '@mui/material/styles';
import CustomDialog from '../../../../../../../components/Dialog/CustomDialog';
import ApproverQueryViewer from '../../../../../../Dashboard/components/ApproverQueryViewer';
import { useTranslation } from 'react-i18next';

interface QueryThreadDialogProps {
  open: boolean;
  onClose: () => void;
  queryData: any;
  onSend: (queryMessage: string) => void;
  onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number) => void;
  isQueryFetchComplete?: boolean;
  conversation: any[];
  tripName?: string;
  answerText: string;
  setAnswerText: (val: string) => void;
  disabled?: boolean;
  loading?: boolean;
  hasPendingParentQuery?: boolean;
  nextConversation?: any[];
  nextHasPendingParentQuery?: boolean;
  currentTaskApprovedAmount?: number;
  fromQuerDetailsApprover?: boolean; // ✅ New prop to identify if opened from query details in approver dashboard
}

const QueryThreadDialog: React.FC<QueryThreadDialogProps> = ({
  open,
  onClose,
  onSend,
  onSendApprover,
  conversation,
  tripName,
  answerText,
  setAnswerText,
  disabled = false,
  loading = false,
  hasPendingParentQuery = false,
  nextConversation = [],
  nextHasPendingParentQuery = false,
  currentTaskApprovedAmount,
  fromQuerDetailsApprover
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const handleSendQuery = (message: string) => {
    onSend(message);
  };

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={t("Approver.hotelConsolidation.QueryModalTitle")}
      fullWidth
      maxWidth="sm"
      titleBarColor={theme.palette.primary.main}
      content={
        <ApproverQueryViewer
          previousQueries={conversation}
          nextQueries={nextConversation}
          tripName={tripName ?? ""}
          answer={answerText}
          onAnswerChange={setAnswerText}
          onSend={() => handleSendQuery(answerText)}
          onSendApprover={onSendApprover}
          nextHasPendingParentQuery={nextHasPendingParentQuery}
          hasPendingParentQuery={hasPendingParentQuery}
          currentTaskApprovedAmount={currentTaskApprovedAmount}
          fromQuerDetailsApprover={fromQuerDetailsApprover}
        />
      }
    />
  );
};

export default QueryThreadDialog;