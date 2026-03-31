import { Fragment, memo, useCallback, useState } from "react";
import { Box, Checkbox, Tooltip } from "@mui/material";
import { VoucherExtractedData } from "../../../../../intefaces/InvoiceTypeInterface";
import { GetSubmittedVoucherDetails } from "../../../../../server/api/getVoucherDetails";
import { PostEligibilityCheckApprover } from "../../../../../server/api/postEligibilityApprover";
import { formatDate } from "../../../../../components/formatDate";
import { PostWorkflowActionForHotel } from "../../../../../server/api/postWorkflowActionForHotel";
import HotelHeader from "../../ApprovedTripExpenceListNew/ApprovedTripCard/HotelConsolidationList/HotelHeader";
import HotelConsolidationDatagrid from "../../ApprovedTripExpenceListNew/ApprovedTripCard/HotelConsolidationList/HotelConsolidationDatagrid";
import HotelHeaderActions from "../../ApprovedTripExpenceListNew/ApprovedTripCard/HotelConsolidationList/HotelHeaderActions/HotelHeaderActions";
import ApproveVoucherDialog from "../../../../../components/Dialog/ApproveVoucherDialog";
import HotelVoucherDetailsModal from "../../ApprovedTripExpenceListNew/ApprovedTripCard/HotelConsolidationList/HotelVoucherDetailsModal";
import { useQueryClient } from "@tanstack/react-query";
import { PostApproverPrevious } from "../../../../../server/api/postApproverPrevious";
import { PostApproverResubmit } from "../../../../../server/api/postApproverSubmit";

export interface HotelGroupDto {
  hotel_details: VoucherExtractedData;
  consolidation_list: any[];
  hotel_id: number;
}

interface HotelConsolidationListProps {
  data: any;
  displayedConsolidatedList: any[];
  fetchTrips?: () => void;
  category?: string;
  date?: string;
  matchedVoucherList?: any[];
  fromNonTrip?: boolean;
  fetchInvoiceGroups?: () => void;
  claimedAmount?: string;
  onApproveNotification?: (data: any) => void;
  tabkey?: string;
  onRevertQuery?: () => void;
  differentVoucherMap?: Record<number, any>;
  onViewVoucher?: any;
  isTrip?: boolean;
  isBulkSelected?: boolean;
  // ── NEW: bulk selection callbacks ──
  selectedHotelIds?: Set<number>;
  onHotelSelect?: (hotelId: number, selected: boolean) => void;
}

const HotelConsolidationList = memo<HotelConsolidationListProps>((p) => {
  const {
    data,
    displayedConsolidatedList,
    fetchTrips,
    fetchInvoiceGroups,
    category,
    date,
    matchedVoucherList,
    fromNonTrip,
    claimedAmount,
    onApproveNotification,
    tabkey,
    onRevertQuery,
    differentVoucherMap,
    onViewVoucher,
    isTrip,
    isBulkSelected = false,
    // ── NEW ──
    selectedHotelIds,
    onHotelSelect,
  } = p;
  const hotelArray = Array.isArray(data) ? data : data ? [data] : [];

  const [storedEligibilityResponse, setStoredEligibilityResponse] = useState<any>(null);
  const [openVoucherModal, setOpenVoucherModal] = useState(false);
  const [selectedVoucherData, setSelectedVoucherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [approveData, setApproveData] = useState<any>(null);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);
  const [alert, setAlert] = useState<{ open: boolean; type: "success" | "error"; message: string }>({
    open: false,
    type: "success",
    message: "",
  });
  const [answerText, setAnswerText] = useState("");
  const [openQueryDialog, setOpenQueryDialog] = useState(false);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);

  const queryClient = useQueryClient();

  const handleVoucherViewClick = async (voucherId: number) => {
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
  };

  const fetchEligibility = async (selectedVoucher: any) => {
    try {
      const voucherWithDates = {
        ...selectedVoucher,
        from_date: formatDate(data.hotel_details.from_date),
        to_date: formatDate(data.hotel_details.to_date),
      };
      const eligibilityResponse = await PostEligibilityCheckApprover([voucherWithDates]);
      setStoredEligibilityResponse(eligibilityResponse.data);
    } catch (error) {
      console.error("Eligibility API Error:", error);
    }
  };

  const handleCloseVoucherModal = () => {
    setOpenVoucherModal(false);
    setSelectedVoucherData(null);
    setStoredEligibilityResponse(null);
  };

  const handleApprove = async (
    workflowAction: "A" | "R" | "Q",
    workflowComment: string | null = null,
    approvedAmount: string,
    consList: any[],
    hotelDetails: VoucherExtractedData,
    hotelId: number
  ) => {
    const selectedVoucherId = hotelDetails?.voucher_id;
    if (!selectedVoucherId) return;

    const matchedVoucherList = consList.flatMap((consolidation) =>
      (consolidation.voucher_list || []).filter(
        (voucher: any) => voucher.voucher_id === selectedVoucherId
      )
    );

    const approvedAmountFloat =
      workflowAction === "R"
        ? hotelDetails.claimed_amount || 0
        : workflowAction === "Q"
        ? 0
        : parseFloat(approvedAmount) || 0;

    const proportion =
      parseFloat(hotelDetails.claimed_amount) > 0
        ? Number(approvedAmountFloat) / Number(parseFloat(hotelDetails.claimed_amount || "0"))
        : 1;

    const updatedMatchedVoucherList = matchedVoucherList.map((voucher: any) => ({
      ...voucher,
      approved_amount: voucher.claimed_amount * proportion,
    }));

    const payload = {
      voucher_short_list: [],
      consolidation_list: [],
      approval_voucher_header_hotel: {
        work_flow_action: workflowAction,
        work_flow_comment: workflowComment,
        approval_voucher_hotel_list: updatedMatchedVoucherList,
      },
    };

    try {
      const response = await PostWorkflowActionForHotel(payload);
      queryClient.invalidateQueries({ queryKey: ["myQueriesCount"] });
      if (onApproveNotification) onApproveNotification(response);
    } catch (error) {
      console.error("Error calling PostWorkflowActionForHotel:", error);
    }
  };

  const handleSendQuery = async (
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
      const matchedGroup = consList.find(
        (group: any) =>
          Array.isArray(group.voucher_list) &&
          group.voucher_list.some((v: any) => v.task_id === taskId)
      );
      if (!matchedGroup) {
        setAlert({ open: true, type: "error", message: "No matching voucher group found!" });
        return;
      }
      const matchedVoucher = matchedGroup.voucher_list.find((v: any) => v.task_id === taskId);
      if (!matchedVoucher) throw new Error("Matching voucher not found in selected group.");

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
        queryClient.invalidateQueries({ queryKey: ["myQueriesCount"] });
        const resData = response?.data || response;
        if (resData?.success || resData?.status === "success" || response?.status === 200) {
          setAlert({ open: true, type: "success", message: "Query sent successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          if (typeof fetchInvoiceGroups === "function") await fetchInvoiceGroups();
          setAnswerText("");
          setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Query failed!" });
        }
      } else {
        const selectedVoucherId = hotelDetails?.voucher_id;
        const matchedVoucherList = consList.flatMap((consolidation) =>
          (consolidation.voucher_list || []).filter(
            (voucher: any) => voucher.voucher_id === selectedVoucherId
          )
        );
        const payload = {
          voucher_short_list: [],
          consolidation_list: [],
          approval_voucher_header_hotel: {
            work_flow_action: "Q",
            work_flow_comment: queryMessage,
            approval_voucher_hotel_list: matchedVoucherList.map((voucher: any) => ({
              ...voucher,
              approved_amount: 0,
            })),
          },
        };
        const response = await PostWorkflowActionForHotel(payload);
        queryClient.invalidateQueries({ queryKey: ["myQueriesCount"] });
        const resData = response?.data || response;
        if (resData?.success || resData?.status === "success" || response?.status === 200) {
          setAlert({ open: true, type: "success", message: "Query sent successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          if (typeof fetchInvoiceGroups === "function") await fetchInvoiceGroups();
          setAnswerText("");
          setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
          if (onApproveNotification) onApproveNotification(response);
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Query failed!" });
        }
      }
    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendApprover = async (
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
      const matchedGroup = consList.find(
        (group: any) =>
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
      queryClient.invalidateQueries({ queryKey: ["myQueriesCount"] });
      const resData = response?.data || response;

      if (resData?.success || resData?.status === "success" || response?.status === 200) {
        localStorage.setItem("approverResubmitSuccess", "true");
        window.dispatchEvent(new CustomEvent("approverResubmitSuccess", { detail: { success: true } }));
        setAlert({ open: true, type: "success", message: "Response submitted successfully!" });
        if (typeof fetchTrips === "function") await fetchTrips();
        if (typeof fetchInvoiceGroups === "function") await fetchInvoiceGroups();
        setAnswerText("");
        setTimeout(() => { setOpenVoucherModal(false); setOpenQueryDialog(false); setOpenThreadDialog(false); }, 100);
        if (onApproveNotification) onApproveNotification(response);
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Response submission failed!" });
      }
    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  function areAllApproved(group: any) {
    if (!Array.isArray(group?.consolidation_list)) return false;
    return group.consolidation_list.every(
      (consolidation: any) =>
        Array.isArray(consolidation?.voucher_list) &&
        consolidation.voucher_list.every(
          (voucher: any) => voucher?.action_type === "A" || voucher?.action_type === "X"
        )
    );
  }

  return (
    <>
      {hotelArray.map(
        (group: { hotel_details: VoucherExtractedData; consolidation_list: any[]; hotel_id: number }) => {
          // ── per-card checkbox state ──
          const isSelected = selectedHotelIds?.has(group.hotel_id) ?? false;
          const isSelectable = !areAllApproved(group);

          return (
            <Fragment key={group.hotel_details.voucher_id}>
              <Box
                sx={{
                  outline: isSelected ? "2px solid" : "none",
                  outlineColor: isSelected ? "primary.main" : "transparent",
                  borderRadius: 2,
                  transition: "outline 0.15s ease",
                }}
              >
                <HotelHeader
                  details={group.hotel_details}
                  onViewClick={handleVoucherViewClick}
                  taskId={group.consolidation_list[0].voucher_list[0].task_id}
                  approvedBy={group.consolidation_list[0].voucher_list[0].approved_by}
                  consolidation_list={group.consolidation_list}
                  differentVoucherMap={differentVoucherMap}
                  // ── NEW checkbox props ──
                  selectable={isSelectable}
                  checked={isSelected}
                  onCheckChange={(checked) => onHotelSelect?.(group.hotel_id, checked)}
                />

                <Box
                  sx={{
                    "& .MuiDataGrid-row": {
                      "&.row-over-limit": { backgroundColor: "#ffe6e6" },
                      "&.row-within-limit": { backgroundColor: "#e6ffe6" },
                    },
                    ...(isSelected ? { pointerEvents: "none", opacity: 0.6 } : {}),
                  }}
                >
                  <HotelConsolidationDatagrid
                    rows={group.consolidation_list}
                    differentVoucherMap={differentVoucherMap}
                    getRowId={(row) => row.consolidation_id}
                    getRowClassName={(params) => {
                      const claimed = params.row.claimed_amount ?? 0;
                      const eligibility = params.row.eligibility_amount ?? 0;
                      return claimed > eligibility ? "row-over-limit" : "row-within-limit";
                    }}
                  />
                </Box>

                {/* Hide actions when bulk-selected or individually selected */}
                {!isBulkSelected && !isSelected && (
                  <HotelHeaderActions
                    details={group.hotel_details}
                    onApprove={(approvalAmount) => {
                      setApproveData({
                        approvalAmount,
                        approvalNote: "",
                        consList: group.consolidation_list,
                        hotelDetails: group.hotel_details,
                        hotelId: group.hotel_id,
                      });
                      setOpenApproveDialog(true);
                    }}
                    onReject={(rejectionReason) =>
                      handleApprove("R", rejectionReason, "0", group.consolidation_list, group.hotel_details, group.hotel_id)
                    }
                    onQuery={(queryMessage) =>
                      handleApprove("Q", queryMessage, "0", group.consolidation_list, group.hotel_details, group.hotel_id)
                    }
                    onRevertQuery={onRevertQuery}
                    onQuerySend={(queryMessage, nextConversation, currentConversation) =>
                      handleSendQuery(
                        queryMessage,
                        group.consolidation_list,
                        group.hotel_details,
                        group.consolidation_list[0].voucher_list[0].task_id,
                        nextConversation || [],
                        currentConversation || []
                      )
                    }
                    onSendApprover={(approvedAmount, queryResponse, queryId) =>
                      handleSendApprover(
                        approvedAmount,
                        queryResponse,
                        group.consolidation_list,
                        group.hotel_details,
                        group.consolidation_list[0].voucher_list[0].task_id,
                        queryId
                      )
                    }
                    defaultAmount={
                      group.hotel_details.approved_amount != null &&
                      Number(group.hotel_details.approved_amount) !== 0
                        ? Number(group.hotel_details.approved_amount)
                        : Number(group.hotel_details.claimed_amount) || 0
                    }
                    disabled={areAllApproved(group)}
                    expenseStatus={group.consolidation_list[0].voucher_list[0].action_type}
                    taskId={group.consolidation_list[0].voucher_list[0].task_id}
                    nextTaskId={group.consolidation_list[0].voucher_list[0].next_task_id}
                  />
                )}
              </Box>
            </Fragment>
          );
        }
      )}

      <ApproveVoucherDialog
        open={openApproveDialog}
        onClose={() => setOpenApproveDialog(false)}
        onApprove={() => {
          if (approveData) {
            handleApprove(
              "A",
              approveData.approvalNote,
              approveData.approvalAmount,
              approveData.consList,
              approveData.hotelDetails,
              approveData.hotelId
            );
          }
          setOpenApproveDialog(false);
        }}
        context={{ data: approveData }}
        title="Approve Voucher"
        message={
          approveData?.hotelDetails?.voucher_id &&
          differentVoucherMap?.[approveData.hotelDetails.voucher_id] === true
            ? "This voucher has been modified. Are you sure you want to approve this entire Bill?"
            : "Are you sure you want to approve this entire Bill?"
        }
      />

      <HotelVoucherDetailsModal
        open={openVoucherModal}
        comparisonResult={comparisonResult}
        originalData={originalData}
        onClose={handleCloseVoucherModal}
        loading={loading}
        selectedVoucherData={selectedVoucherData}
        storedEligibilityResponse={storedEligibilityResponse}
        category={category}
        date={date}
        displayedConsolidatedList={displayedConsolidatedList}
        matchedVoucherList={matchedVoucherList}
        fromNonTrip={fromNonTrip}
        fetchTrips={fetchTrips}
        fetchInvoiceGroups={fetchInvoiceGroups}
        claimedAmount={claimedAmount}
        onApproveNotification={onApproveNotification}
        tabkey={tabkey}
      />
    </>
  );
});

export default HotelConsolidationList;