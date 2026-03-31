import React, { useState } from "react";
import { Box, Grid } from "@mui/material";
import RejectionDialog from "../../../../../../../components/ApproverDialogs/RejectionDialog";
import QueryDialog from "../../../../../../../components/ApproverDialogs/QueryDialog";
import { PostRevokeQuery } from "../../../../../../../server/api/postRevokeQuery";
import { GetApproverQueryVoucherList } from "../../../../../../../server/api/GetApproverQuery";
import ApprovalAmountField from "./ApprovalAmountField";
import ActionButtonsContainer from "./ActionButtonsContainer";
import { VoucherExtractedData } from "../../../../../../../intefaces/InvoiceTypeInterface";
import QueryThreadDialog from "./QueryThreadDialog";
import RevokeQueryDialog from "../../../../RevokeQueryConfirmationDialog";
import { useQueryClient } from "@tanstack/react-query";
 
interface HotelActionsProps {
  onApprove: (approvalAmount: string) => void;
  onReject: (rejectionReason: string) => void;
  onQuery: (queryMessage?: string) => void;
  onRevertQuery?: () => void;
  onShowQueryDetails?: () => void;
  onQuerySend: (queryMessage: string, nextConversation: any[], currentConversation: any[]) => void;
  onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number, nextConversation: any[]) => void;
  defaultAmount?: number;
  disabled?: boolean;
  expenseStatus: string;
  taskId: number;
  details: VoucherExtractedData;
  nextTaskId?: number;
}
 
const HotelHeaderActions: React.FC<HotelActionsProps> = ({
  onApprove,
  onReject,
  onQuery,
  onRevertQuery,
  onShowQueryDetails,
  defaultAmount = 0,
  disabled = false,
  expenseStatus,
  taskId,
  details,
  onQuerySend,
  onSendApprover,
  nextTaskId
}) => {
  console.log("Rendering HotelHeaderActions with details:", disabled);
  const [approvalAmount, setApprovalAmount] = useState<string>(
    defaultAmount.toString()
  );
  const [openRejectionDialog, setOpenRejectionDialog] = useState<boolean>(false);
  const [openQueryDialog, setOpenQueryDialog] = useState<boolean>(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeDialogRow, setRevokeDialogRow] = useState<any>(null);
  const [queryData, setQueryData] = useState<any>(null);
  const [conversation, setConversation] = useState<any[]>([]);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);
  const [tripName, setTripName] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasPendingParentQuery, setHasPendingParentQuery] = useState(false);
  const [nextConversation, setNextConversation] = useState<any[]>([]);
  const [nextHasPendingParentQuery, setNextHasPendingParentQuery] = useState(false);
 const queryClient = useQueryClient();
 
  const buildConversationFromTaskList = (taskList: any[]) => {
    const sortedTasks = taskList.sort((a: any, b: any) => a.task_id - b.task_id);
    return sortedTasks
      .flatMap((task: any) => task.queries || [])
      .map((q: any) => ({
        query_id: q.query_id,
        query_text: q.query_text,
        query_response: q.query_response,
        response_by: q.response_by,
        response_on: q.response_on,
        task_status: q.task_status,
        has_pending_parent_query: q.has_pending_parent_query,
      }));
  };
 
  const handleApprove = () => {
    if (approvalAmount && parseFloat(approvalAmount) >= 0) {
      onApprove(approvalAmount);
    }
  };
 
  const handleRejectClick = () => {
    setOpenRejectionDialog(true);
  };
 
  const handleConfirmReject = (rejectionReason: string) => {
    onReject(rejectionReason);
  };
 
  const handleQuery = (queryMessage: string) => {
    onQuery(queryMessage);
  };
 
  const handleConfirmRevoke = async () => {
    try {
      if (revokeDialogRow?.task_id) {
 
        await PostRevokeQuery(revokeDialogRow.task_id);
        queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
        if (onRevertQuery) {
          onRevertQuery();
        }
      }
    } catch (error) {
      console.error("Error reverting query:", error);
    } finally {
      setRevokeDialogOpen(false);
      setRevokeDialogRow(null);
    }
  };
 
  const handleRevertQuery = () => {
    setRevokeDialogRow({ task_id: taskId });
    setRevokeDialogOpen(true);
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
 console.log("hasPendingParentQuery",hasPendingParentQuery)
      // -------- NEXT TASK --------
      if (nextTaskId) {
        const nextResponse = await GetApproverQueryVoucherList({
          task_id: Number(nextTaskId),
        });
 
        const nextConversation = buildConversationFromTaskList(
          nextResponse.data || []
        );
 
        setNextConversation(nextConversation);
 
        // Extract has_pending_parent_query from the latest query in next conversation
        if (nextConversation.length > 0) {
          const latestNextQuery = nextConversation[nextConversation.length - 1];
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
 
      if (onShowQueryDetails) {
        onShowQueryDetails();
      }
    } catch (error) {
      console.error("Error fetching query details:", error);
    } finally {
      setLoading(false);
    }
  };
 
  const handleSendQueryFromDialog = (queryMessage: string) => {
    if (onQuerySend) {
      onQuerySend(queryMessage, nextConversation, conversation);
    }
  };
 
  const handleSendApproverFromDialog = (
    approvedAmount: number,
    queryResponse: string,
    queryId: number
  ) => {
    if (onSendApprover) {
      onSendApprover(approvedAmount, queryResponse, queryId, nextConversation);
    }
  };
 
  const isApprovalDisabled = ["Q", "A", "B", "C","X"].includes(expenseStatus);
 
  return (
    <>
      <Box
        sx={{
          p: 1,
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
          bgcolor: "grey.25",
        }}
      >
        <Grid container spacing={1} alignItems="center">
          <ApprovalAmountField
            value={approvalAmount}
            onChange={setApprovalAmount}
            disabled={disabled || expenseStatus === "Q" || expenseStatus === "X"}
          />
 
          <ActionButtonsContainer
            onApprove={handleApprove}
            onReject={handleRejectClick}
            onQuery={() => setOpenQueryDialog(true)}
            onRevertQuery={handleRevertQuery}
            onShowQueryDetails={handleShowQueryDetails}
            disabled={disabled}
            expenseStatus={expenseStatus}
            approvalDisabled={isApprovalDisabled}
            approvalAmount={approvalAmount}
            taskId={taskId}
            nextTaskId={nextTaskId}
            details={details}
            onSendApprover={onSendApprover}
            onQuerySend={onQuerySend}
          />
        </Grid>
      </Box>
      <RevokeQueryDialog
        open={revokeDialogOpen}
        onClose={() => setRevokeDialogOpen(false)}
        onConfirm={handleConfirmRevoke}
      />
 
      <RejectionDialog
        open={openRejectionDialog}
        onClose={() => setOpenRejectionDialog(false)}
        onConfirmReject={handleConfirmReject}
      />
 
      <QueryDialog
        open={openQueryDialog}
        onClose={() => setOpenQueryDialog(false)}
        onConfirmsendQuery={handleQuery}
        title="Query Message"
      />
 
      <QueryThreadDialog
        open={openThreadDialog}
        onClose={() => setOpenThreadDialog(false)}
        conversation={conversation}
        queryData={queryData}
        tripName={tripName}
        onSend={handleSendQueryFromDialog}
        onSendApprover={handleSendApproverFromDialog}
        answerText={queryData?.answerText || ""}
        setAnswerText={(text) =>
          setQueryData((prev: any) => ({ ...prev, answerText: text }))
        }
        loading={loading}
        hasPendingParentQuery={hasPendingParentQuery}
        nextConversation={nextConversation}
        nextHasPendingParentQuery={nextHasPendingParentQuery}
        currentTaskApprovedAmount={parseFloat(approvalAmount)}
        fromQuerDetailsApprover={false}
      />
    </>
  );
};
 
export default HotelHeaderActions; 
 