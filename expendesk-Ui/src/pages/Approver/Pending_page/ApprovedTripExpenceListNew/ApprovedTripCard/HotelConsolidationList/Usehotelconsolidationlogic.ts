import { useState, useCallback } from "react";
import { GetSubmittedVoucherDetails } from "../../../../../../server/api/getVoucherDetails";
import { PostEligibilityCheckApprover } from "../../../../../../server/api/postEligibilityApprover";
import { PostWorkflowActionForHotel } from "../../../../../../server/api/postWorkflowActionForHotel";
import { PostApproverPrevious } from "../../../../../../server/api/postApproverPrevious";
import { PostApproverResubmit } from "../../../../../../server/api/postApproverSubmit";
import { formatDate } from "../../../../../../components/utis/dateParsingmethod";
import { VoucherExtractedData } from "../../../../../../intefaces/InvoiceTypeInterface";
import { HotelGroupDto } from "./HotelConsolidationList";

interface UseHotelConsolidationLogicProps {
  data: HotelGroupDto[];
  tripDto: any;
  fetchTrips?: () => Promise<void> | void;
  onApproveNotification?: (data: any) => void;
  differentVoucherMap?: Record<number, any>;
}

export const useHotelConsolidationLogic = ({
  data,
  tripDto,
  fetchTrips,
  onApproveNotification,
  differentVoucherMap,
}: UseHotelConsolidationLogicProps) => {

  // ── Voucher modal state ──────────────────────────────────────────────────────
  const [storedEligibilityResponse, setStoredEligibilityResponse] = useState<any>(null);
  const [openVoucherModal, setOpenVoucherModal] = useState(false);
  const [selectedVoucherData, setSelectedVoucherData] = useState<any>(null);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);

  // ── Loading / alert ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ open: boolean; type: "success" | "error"; message: string }>({
    open: false,
    type: "success",
    message: "",
  });

  // ── Single-hotel approve dialog ──────────────────────────────────────────────
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [approveData, setApproveData] = useState<any>(null);

  // ── Query / thread dialogs ───────────────────────────────────────────────────
  const [answerText, setAnswerText] = useState("");
  const [openQueryDialog, setOpenQueryDialog] = useState(false);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);

  // ── Bulk selection state ─────────────────────────────────────────────────────
  const [selectedHotelIds, setSelectedHotelIds] = useState<Set<number>>(new Set());
  const [bulkApproveDialogOpen, setBulkApproveDialogOpen] = useState(false);
  const [bulkRejectDialogOpen, setBulkRejectDialogOpen] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────────
  // Bulk selection helpers
  // ─────────────────────────────────────────────────────────────────────────────

  const handleHotelSelect = useCallback((hotelId: number, selected: boolean) => {
    setSelectedHotelIds((prev) => {
      const next = new Set(prev);
      selected ? next.add(hotelId) : next.delete(hotelId);
      return next;
    });
  }, []);

  const clearBulkSelection = useCallback(() => setSelectedHotelIds(new Set()), []);

const isHotelActionable = (g: HotelGroupDto) =>
  Array.isArray(g.consolidation_list) &&
  !g.consolidation_list.every((item) => item?.approved_amount != null && item?.approved_amount > 0) &&
  g.consolidation_list[0]?.voucher_list?.[0]?.action_type !== "X";  // ← add this

  const selectableCount = data.filter(isHotelActionable).length;

  const selectAll = useCallback(() => {
    setSelectedHotelIds(new Set(data.filter(isHotelActionable).map((g) => g.hotel_id)));
  }, [data]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Shared payload builder
  // ─────────────────────────────────────────────────────────────────────────────

  const buildHotelPayload = useCallback(
    (
      group: HotelGroupDto,
      workflowAction: "A" | "R" | "Q",
      workflowComment: string | null,
      approvedAmountOverride?: number
    ) => {
      const { hotel_details, consolidation_list } = group;
      const selectedVoucherId = hotel_details?.voucher_id;
      if (!selectedVoucherId) return null;

      const matchedVouchers = consolidation_list.flatMap((c) =>
        (c.voucher_list || []).filter((v: any) => v.voucher_id === selectedVoucherId)
      );

      const updatedVouchers = matchedVouchers.map((v: any) => ({
        ...v,
        approved_amount:
          approvedAmountOverride !== undefined ? approvedAmountOverride : v.claimed_amount,
      }));

      return {
        voucher_short_list: [],
        consolidation_list: [],
        approval_voucher_header_hotel: {
          work_flow_action: workflowAction,
          work_flow_comment: workflowComment,
          approval_voucher_hotel_list: updatedVouchers,
        },
      };
    },
    []
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // Single-hotel approve
  // ─────────────────────────────────────────────────────────────────────────────

  const handleApprove = useCallback(
    async (
      workflowAction: "A" | "R" | "Q",
      workflowComment: string | null = null,
      approvedAmount: string,
      consList: any[],
      hotelDetails: VoucherExtractedData,
      hotelId: number
    ) => {
      const group = data.find((g) => g.hotel_id === hotelId);
      if (!group) return;

      const approvedAmountFloat =
        workflowAction === "R"
          ? parseFloat(hotelDetails.claimed_amount) || 0
          : workflowAction === "Q"
          ? 0
          : parseFloat(approvedAmount) || 0;

      const proportion =
        parseFloat(hotelDetails.claimed_amount) > 0
          ? approvedAmountFloat / parseFloat(hotelDetails.claimed_amount || "0")
          : 1;

      const selectedVoucherId = hotelDetails?.voucher_id;
      if (!selectedVoucherId) return;

      const matchedVouchers = consList.flatMap((c) =>
        (c.voucher_list || []).filter((v: any) => v.voucher_id === selectedVoucherId)
      );

      const updatedVouchers = matchedVouchers.map((v: any) => ({
        ...v,
        approved_amount: v.claimed_amount * proportion,
      }));

      const payload = {
        voucher_short_list: [],
        consolidation_list: [],
        approval_voucher_header_hotel: {
          work_flow_action: workflowAction,
          work_flow_comment: workflowComment,
          approval_voucher_hotel_list: updatedVouchers,
        },
      };

      try {
        const response = await PostWorkflowActionForHotel(payload);
        if (onApproveNotification) onApproveNotification(response);
      } catch (error) {
        console.error("Error calling PostWorkflowActionForHotel:", error);
      }
    },
    [data, onApproveNotification]
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // Bulk approve  ← UPDATED: alerts on success / error
  // ─────────────────────────────────────────────────────────────────────────────

  const handleBulkApprove = useCallback(async () => {
    const selectedGroups = data.filter((g) => selectedHotelIds.has(g.hotel_id));
    let hasError = false;

    for (const group of selectedGroups) {
      const payload = buildHotelPayload(group, "A", null);
      if (!payload) continue;
      try {
        const response = await PostWorkflowActionForHotel(payload);
        if (onApproveNotification) onApproveNotification(response);
      } catch (error) {
        console.error("Bulk approve error for hotel", group.hotel_id, error);
        hasError = true;
      }
    }

    if (typeof fetchTrips === "function") await fetchTrips();
    clearBulkSelection();
    setBulkApproveDialogOpen(false);

    // ── NEW: show result alert ──
    setAlert({
      open: true,
      type: hasError ? "error" : "success",
      message: hasError
        ? "Some hotels could not be approved. Please try again."
        : `${selectedGroups.length} hotel(s) approved successfully!`,
    });
  }, [data, selectedHotelIds, fetchTrips, onApproveNotification, clearBulkSelection, buildHotelPayload]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Bulk reject  ← UPDATED: alerts on success / error
  // ─────────────────────────────────────────────────────────────────────────────

  const handleBulkReject = useCallback(async (reason: string) => {
    const selectedGroups = data.filter((g) => selectedHotelIds.has(g.hotel_id));
    let hasError = false;

    for (const group of selectedGroups) {
      const payload = buildHotelPayload(group, "R", reason);
      if (!payload) continue;
      try {
        const response = await PostWorkflowActionForHotel(payload);
        if (onApproveNotification) onApproveNotification(response);
      } catch (error) {
        console.error("Bulk reject error for hotel", group.hotel_id, error);
        hasError = true;
      }
    }

    if (typeof fetchTrips === "function") await fetchTrips();
    clearBulkSelection();
    setBulkRejectDialogOpen(false);

    // ── NEW: show result alert ──
    setAlert({
      open: true,
      type: hasError ? "error" : "success",
      message: hasError
        ? "Some hotels could not be rejected. Please try again."
        : `${selectedGroups.length} hotel(s) rejected successfully!`,
    });
  }, [data, selectedHotelIds, fetchTrips, onApproveNotification, clearBulkSelection, buildHotelPayload]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Voucher view / eligibility
  // ─────────────────────────────────────────────────────────────────────────────

  const fetchEligibility = useCallback(async (selectedVoucher: any) => {
    try {
      const voucherWithDates = {
        ...selectedVoucher,
        from_date: formatDate(tripDto.from_date),
        to_date: formatDate(tripDto.to_date),
      };
      const eligibilityResponse = await PostEligibilityCheckApprover([voucherWithDates]);
      setStoredEligibilityResponse(eligibilityResponse.data);
    } catch (error) {
      console.error("Eligibility API Error:", error);
    }
  }, [tripDto]);

  const handleVoucherViewClick = useCallback(async (voucherId: number) => {
    try {
      setLoading(true);
      const response = await GetSubmittedVoucherDetails(voucherId);
      setOriginalData(response?.data?.original_voucher);
      setComparisonResult(response?.data?.comparison_result);
      setSelectedVoucherData(response.data.voucher);
      await fetchEligibility(response.data.voucher);
      setOpenVoucherModal(true);
    } catch (error) {
      console.error("Error fetching voucher details:", error);
    } finally {
      setLoading(false);
    }
  }, [fetchEligibility]);

  const handleCloseVoucherModal = useCallback(() => {
    setOpenVoucherModal(false);
    setSelectedVoucherData(null);
    setStoredEligibilityResponse(null);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // Query send
  // ─────────────────────────────────────────────────────────────────────────────

  const handleSendQuery = useCallback(async (
    queryMessage: string,
    consList: any[],
    hotelDetails: VoucherExtractedData,
    taskId: number,
    nextConversation: any[],
    currentConversation: any[]
  ) => {
    if (!taskId) {
      setAlert({ open: true, type: "error", message: "Task ID is missing!" });
      return;
    }
    setLoading(true);
    try {
      const matchedGroup = consList.find((group: any) =>
        Array.isArray(group.voucher_list) &&
        group.voucher_list.some((v: any) => v.task_id === taskId)
      );
      if (!matchedGroup) {
        setAlert({ open: true, type: "error", message: "No matching voucher group found!" });
        return;
      }

      const hasNextQueries = nextConversation && nextConversation.length > 0;

      if (hasNextQueries) {
        const firstNextQuery = nextConversation[0];
        const queryIdToUse = firstNextQuery.query_id;
        if (!queryIdToUse) {
          setAlert({ open: true, type: "error", message: "No query ID found in next conversation!" });
          return;
        }
        const response = await PostApproverPrevious({
          query_id: queryIdToUse,
          query_text: queryMessage,
          task_ids: [taskId],
        });
        const resData = response?.data || response;
        if (resData?.success || resData?.status === "success" || response?.status === 200) {
          localStorage.setItem("approverResubmitSuccess", "true");
          window.dispatchEvent(new CustomEvent("approverResubmitSuccess", { detail: { success: true } }));
          setAlert({ open: true, type: "success", message: "Query sent successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          setAnswerText("");
          setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Query failed!" });
        }
      } else {
        const selectedVoucherId = hotelDetails?.voucher_id;
        const matchedVoucherList = consList.flatMap((c) =>
          (c.voucher_list || []).filter((v: any) => v.voucher_id === selectedVoucherId)
        );
        const payload = {
          voucher_short_list: [],
          consolidation_list: [],
          approval_voucher_header_hotel: {
            work_flow_action: "Q",
            work_flow_comment: queryMessage,
            approval_voucher_hotel_list: matchedVoucherList.map((v: any) => ({ ...v, approved_amount: 0 })),
          },
        };
        const response = await PostWorkflowActionForHotel(payload);
        const resData = response?.data || response;
        if (resData?.success || resData?.status === "success" || response?.status === 200) {
          setAlert({ open: true, type: "success", message: "Query sent successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          setAnswerText("");
          setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
          if (onApproveNotification) onApproveNotification(response);
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Query failed!" });
        }
      }
    } catch (error: any) {
      setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
    } finally {
      setLoading(false);
    }
  }, [fetchTrips, onApproveNotification]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Approver resubmit
  // ─────────────────────────────────────────────────────────────────────────────

  const handleSendApprover = useCallback(async (
    approvedAmount: number,
    queryResponse: string,
    consList: any[],
    hotelDetails: VoucherExtractedData,
    taskId: number,
    queryId: number
  ) => {
    if (!taskId || !queryId) {
      setAlert({ open: true, type: "error", message: "Task ID or Query ID is missing!" });
      return;
    }
    setLoading(true);
    try {
      const matchedGroup = consList.find((group: any) =>
        Array.isArray(group.voucher_list) &&
        group.voucher_list.some((v: any) => v.task_id === taskId)
      );
      if (!matchedGroup) {
        setAlert({ open: true, type: "error", message: "No matching voucher group found!" });
        return;
      }
      const matchedVoucher = matchedGroup.voucher_list.find((v: any) => v.task_id === taskId);
      if (!matchedVoucher) throw new Error("Matching voucher not found in selected group.");

      const approverPayload = {
        voucher_id: matchedVoucher.voucher_id || matchedVoucher.id,
        task_id: taskId,
        approved_amount: approvedAmount,
        query_id: queryId,
        query_response: queryResponse,
        task_wise_approved_amount: [{ task_id: taskId, approved_amount: approvedAmount }],
      };

      const response = await PostApproverResubmit(approverPayload);
      const resData = response?.data || response;

      if (resData?.success || resData?.status === "success" || response?.status === 200) {
        localStorage.setItem("approverResubmitSuccess", "true");
        window.dispatchEvent(new CustomEvent("approverResubmitSuccess", { detail: { success: true } }));
        setAlert({ open: true, type: "success", message: "Response submitted successfully!" });
        if (fetchTrips) await fetchTrips();
        setAnswerText("");
        setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
        if (onApproveNotification) onApproveNotification(response);
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Response submission failed!" });
      }
    } catch (error: any) {
      setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
    } finally {
      setLoading(false);
    }
  }, [fetchTrips, onApproveNotification]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Utility
  // ─────────────────────────────────────────────────────────────────────────────

  const areAllApproved = useCallback((consolidationList: any[]) => {
    if (!Array.isArray(consolidationList)) return false;
    return consolidationList.every(
      (item) => item?.approved_amount != null && item?.approved_amount > 0
    );
  }, []);

  return {
    // Voucher modal
    storedEligibilityResponse,
    openVoucherModal,
    selectedVoucherData,
    comparisonResult,
    originalData,
    handleVoucherViewClick,
    handleCloseVoucherModal,

    // Loading / alert
    loading,
    alert,
    setAlert,

    // Single-hotel approve dialog
    openApproveDialog,
    setOpenApproveDialog,
    approveData,
    setApproveData,

    // Query dialogs
    answerText,
    openQueryDialog,
    openThreadDialog,

    // Single-hotel handlers
    handleApprove,
    handleSendQuery,
    handleSendApprover,

    // Bulk selection
    selectedHotelIds,
    bulkApproveDialogOpen,
    bulkRejectDialogOpen,
    setBulkApproveDialogOpen,
    setBulkRejectDialogOpen,
    handleHotelSelect,
    clearBulkSelection,
    selectAll,
    selectableCount,
    handleBulkApprove,
    handleBulkReject,

    // Utility
    areAllApproved,
  };
};