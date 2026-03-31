import React, { useState } from 'react';
import { IconButton } from '@mui/material';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import { GetApproverQueryVoucherList } from '../../../../../../../server/api/GetApproverQuery';
import { VoucherExtractedData } from '../../../../../../../intefaces/InvoiceTypeInterface';
import QueryThreadDialog from './QueryThreadDialog';
import CustomTooltip from '../../../../../../../components/ToolTip/ToolTip';
import CustomAlert from '../../../../../../../components/Alert/CustomAlert'; // ✅ Import CustomAlert
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';

interface QueryHistoryButtonProps {
  taskId: number;
  onQueryDataUpdate?: (queryData: any, conversation: any, tripName: string) => void;
  details: VoucherExtractedData;
  onSend: (queryMessage: string, nextConversation: any[], currentConversation: any[]) => void;
  onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number, nextConversation: any[]) => void;
  disabled?: boolean;
  approvalAmount?: any;
  nextTaskId?: number;
}

const QueryHistoryButton: React.FC<QueryHistoryButtonProps> = ({
  taskId,
  nextTaskId,
  details,
  onSend,
  onSendApprover,
  disabled = false,
  approvalAmount,
}) => {
  const { t } = useTranslation();
  const [queryData, setQueryData] = useState<any>(null);
  const [conversation, setConversation] = useState<any[]>([]);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);
  const [tripName, setTripName] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasPendingParentQuery, setHasPendingParentQuery] = useState(false);
  const [nextConversation, setNextConversation] = useState<any[]>([]);
  const [nextHasPendingParentQuery, setNextHasPendingParentQuery] = useState(false);
  const queryClient = useQueryClient();
  // ✅ Add alert state
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string
  }>({
    open: false,
    type: 'success',
    message: ''
  });



  // ✅ Alert close handler
  const onAlertClose = () => {
    setAlert({ open: false, type: 'success', message: '' });
  };

  const buildConversationFromTaskList = (taskList: any[]) => {
    const sortedTasks = taskList.sort((a: any, b: any) => a.task_id - b.task_id);

    return sortedTasks
      .flatMap((task: any) => task.queries || [])
      .map((q: any) => ({
        query_id: q.query_id,
        query_text: q.query_text,
        query_by: q.query_by,
        query_on: q.query_on,
        query_response: q.query_response,
        response_by: q.response_by,
        response_on: q.response_on,
        task_status: q.task_status,
        has_pending_parent_query: q.has_pending_parent_query,
      }));
  };
  const fromQuerDetailsApprover = true
  const handleClick = () => {
    handleShowQueryDetails();
  };

  const handleShowQueryDetails = async () => {
    try {
      setLoading(true);

      // -------- CURRENT TASK --------
      const currentResponse = await GetApproverQueryVoucherList({
        task_id: taskId,
      });
      queryClient.invalidateQueries({
        queryKey: ["myQueriesCount"],
      });
      const currentConversation = buildConversationFromTaskList(
        currentResponse.data || []
      );

      setConversation(currentConversation);


      // Extract has_pending_parent_query from the latest query in current conversation
      if (currentConversation.length > 0) {
        const latestCurrentQuery =
          currentConversation[currentConversation.length - 1];
        setHasPendingParentQuery(
          latestCurrentQuery.has_pending_parent_query || false
        );
      } else {
        setHasPendingParentQuery(false);
      }

      // -------- NEXT TASK --------
      if (nextTaskId) {
        const nextResponse = await GetApproverQueryVoucherList({
          task_id: nextTaskId,
        });

        const nextConversation = buildConversationFromTaskList(
          nextResponse.data || []
        );

        setNextConversation(nextConversation);

        // Extract has_pending_parent_query from the latest query in next conversation
        if (nextConversation.length > 0) {
          const latestNextQuery = nextConversation[nextConversation.length - 1];
          console.log("latestNextQuery", latestNextQuery)
          setNextHasPendingParentQuery(
            latestNextQuery.has_pending_parent_query || false
          );
        } else {
          setNextHasPendingParentQuery(false);
        }
      } else {
        setNextConversation([]);
        setNextHasPendingParentQuery(false);
      }

      setQueryData(currentResponse.data);
      setOpenThreadDialog(true);
      setTripName(details.trip_name);
    } catch (error: any) {
      console.error("Error fetching query details:", error);
      // ✅ Show error alert
      setAlert({
        open: true,
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to load query history'
      });
    } finally {
      setLoading(false);
    }
  };
  console.log("hasPendingParentQuery", hasPendingParentQuery)

  const handleSendQuery = async (queryMessage: string) => {
    try {
      await onSend(queryMessage, nextConversation, conversation);

      // ✅ Show success alert
      setAlert({
        open: true,
        type: 'success',
        message: 'Query sent successfully!'
      });

      // Close the dialog after successful send
      setOpenThreadDialog(false);
      setAnswerText("");
    } catch (error: any) {
      console.error("Error sending query:", error);
      // ✅ Show error alert
      setAlert({
        open: true,
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to send query'
      });
      // Keep dialog open on error so user can retry
    }
  };

  const handleSendApprover = async (
    approvedAmount: number,
    queryResponse: string,
    queryId: number
  ) => {
    if (onSendApprover) {
      try {
        await onSendApprover(approvedAmount, queryResponse, queryId, nextConversation);

        // ✅ Show success alert
        setAlert({
          open: true,
          type: 'success',
          message: 'Response submitted successfully!'
        });

        // Close the dialog after successful send
        setOpenThreadDialog(false);
        setAnswerText("");
      } catch (error: any) {
        console.error("Error sending approver response:", error);
        // ✅ Show error alert
        setAlert({
          open: true,
          type: 'error',
          message: error?.response?.data?.message || error?.message || 'Failed to submit response'
        });
        // Keep dialog open on error so user can retry
      }
    }
  };

  return (
    <>
      <CustomTooltip title={t("Approver.ViewQueries")}>
        <span>
          <IconButton
            onClick={handleClick}
            disabled={disabled}
            size="small"
            sx={{
              color: 'primary.main'
            }}
          >
            <QuestionAnswerIcon />
          </IconButton>
        </span>
      </CustomTooltip>

      <QueryThreadDialog
        open={openThreadDialog}
        onClose={() => setOpenThreadDialog(false)}
        conversation={conversation}
        queryData={queryData}
        tripName={tripName}
        onSend={handleSendQuery}
        onSendApprover={handleSendApprover}
        answerText={answerText}
        setAnswerText={setAnswerText}
        disabled={disabled}
        loading={loading}
        hasPendingParentQuery={hasPendingParentQuery}
        nextConversation={nextConversation}
        nextHasPendingParentQuery={nextHasPendingParentQuery}
        currentTaskApprovedAmount={approvalAmount}
        fromQuerDetailsApprover={fromQuerDetailsApprover}
      />

      {/* ✅ Add CustomAlert */}
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={onAlertClose}
      />
    </>
  );
};

export default QueryHistoryButton;
