import React, { useState, useCallback, useMemo } from "react";
import { Box, Stack } from "@mui/material";
import CustomAlert from "../../Alert/CustomAlert";
import LoadingBackdrop from "../../Loader/Loader";
import { handleWorkflowAction } from "../handleWorkflowSubmit";
import { InlineApproveRejectProps } from "../../../intefaces/InlineApproveReject.types";
import { useWorkflowNavigation } from "./hooks/useWorkflowNavigation";
import { AlertState } from "../../../intefaces/EmployeeCreationInterface";
import { buildConsolidationList, prepareSelectedData } from "./workflowHelpers";
import { AmountInput } from "./AmountInput";
import { ActionButtons } from "./ActionButtons";
import { WorkflowDialogs } from "./WorkflowDialogs";
import { useButtonState } from "./hooks/useButtonState";
import { useVoucherAmount } from "./hooks/useVoucherAmount";
import { useQueryClient } from "@tanstack/react-query";


const InlineApproveReject: React.FC<InlineApproveRejectProps> = ({
  defaultAmount,
  selectedRow,
  index,
  isApproved = false,
  markAsApproved,
  onApprove,
  onRejectSubmit,
  consolidatedList = [],
  setOpenVoucherModal,
  fetchTrips,
  fetchInvoiceGroups,
  category,
  fromNonTrip = false,
  selecedData,
  selectedIndex,
  setSelectedIndex,
  voucherList = [],
  from_consolidation = false,
  comparisonResult,
}) => {
  // Custom hooks
  const { amount, setAmount, approvedAmount, claimedAmount } = useVoucherAmount(selectedRow);
  const { isButtonDisabled } = useButtonState(isApproved, selecedData, from_consolidation);
  const { handleNavigation } = useWorkflowNavigation(
    selectedIndex,
    setSelectedIndex,
    voucherList,
    setOpenVoucherModal,
    fetchTrips,
    markAsApproved,
    index
  );

  // Local state
  const [alert, setAlert] = useState<AlertState>({
    open: false,
    type: "success",
    message: "",
  });
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [queryDialogOpen, setQueryDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
const queryClient = useQueryClient();
  // Helper functions
  const showAlert = useCallback((type: "success" | "error", message: string) => {
    setAlert({ open: true, type, message });
  }, []);

  const refreshList = useCallback(async () => {

    if (from_consolidation) return;
    const refreshFn = fromNonTrip ? fetchInvoiceGroups : fetchTrips;
    if (refreshFn) {
      await Promise.resolve(refreshFn());
    }
    setOpenVoucherModal?.(false);

  }, [from_consolidation, fromNonTrip, fetchInvoiceGroups, fetchTrips, setOpenVoucherModal]);

  // Execute workflow action
  const executeWorkflowAction = useCallback(
    async (
      workflowAction: "A" | "R" | "Q",
      workflowComments: string = "",
      actionAmount?: number
    ) => {
      if (!selectedRow || !consolidatedList) return;

      setLoading(true);
      const preparedData = prepareSelectedData(from_consolidation, consolidatedList, selecedData);
      const consolidationList = buildConsolidationList(selectedRow, consolidatedList);

      try {
        await handleWorkflowAction({
          workflowAction,
          selectedRow,
          consolidatedList,
          fromNonTrip,
          selectedData: preparedData,
          amount: actionAmount ?? amount,
          defaultAmount,
          approvedAmount,
          claimedAmount,
          category,
          buildConsolidationList: () => consolidationList,
          workflowComments,
          onSuccess: async ({ message, payload }) => {
            showAlert("success", message);
            if (workflowAction === "A" && onApprove && payload) {
              onApprove(payload);
            }
            handleNavigation();
                  queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
            await refreshList();
          },
          onError: ({ message }) => {
            showAlert("error", message || `${workflowAction} action failed!`);
          },
        });
      } catch (error: any) {
        showAlert(
          "error",
          error?.response?.data?.message || error?.message || "Something went wrong!"
        );
      } finally {
        setLoading(false);
      }
    },
    [
      selectedRow,
      consolidatedList,
      fromNonTrip,
      amount,
      defaultAmount,
      approvedAmount,
      claimedAmount,
      category,
      from_consolidation,
      selecedData,
      onApprove,
      handleNavigation,
      refreshList,
      showAlert,
    ]
  );

  // Action handlers
  const handleApproveSubmit = useCallback(async () => {
    await executeWorkflowAction("A", "");
    setApproveDialogOpen(false);
  }, [executeWorkflowAction]);

  const handleRejectSubmit = useCallback(
    async (reason: string) => {
      await executeWorkflowAction("R", reason);
      onRejectSubmit?.(reason);
      setRejectDialogOpen(false);
    },
    [executeWorkflowAction, onRejectSubmit]
  );

  const handleQuerySubmit = useCallback(
    async (comment: string) => {
      await executeWorkflowAction("Q", comment, 0);
      setQueryDialogOpen(false);
    },
    [executeWorkflowAction]
  );

  const approveMessage = useMemo(
    () =>
      comparisonResult?.different
        ? "This voucher has been modified. Are you sure you want to approve this entire Bill?"
        : "Are you sure you want to approve this entire Bill?",
    [comparisonResult]
  );

  return (
    <>
      <Box sx={{ borderTop: "1px dashed #ddd", my: 1 }} />
      <LoadingBackdrop open={loading} />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
        <AmountInput
          value={amount}
          disabled={isButtonDisabled}
          onChange={setAmount}
        />

        <ActionButtons
          disabled={isButtonDisabled}
          onApprove={() => setApproveDialogOpen(true)}
          onReject={() => setRejectDialogOpen(true)}
          onQuery={() => setQueryDialogOpen(true)}
        />
      </Stack>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />

      <WorkflowDialogs
        rejectDialogOpen={rejectDialogOpen}
        approveDialogOpen={approveDialogOpen}
        queryDialogOpen={queryDialogOpen}
        voucherId={selectedRow?.voucher_id}
        approveMessage={approveMessage}
        onRejectClose={() => setRejectDialogOpen(false)}
        onApproveClose={() => setApproveDialogOpen(false)}
        onQueryClose={() => setQueryDialogOpen(false)}
        onRejectSubmit={handleRejectSubmit}
        onApproveSubmit={handleApproveSubmit}
        onQuerySubmit={handleQuerySubmit}
      />
    </>
  );
};

export default InlineApproveReject;