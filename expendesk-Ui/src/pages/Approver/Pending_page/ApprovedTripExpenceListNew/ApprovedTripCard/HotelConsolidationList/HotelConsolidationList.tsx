import { Fragment, memo } from "react";
import { Box } from "@mui/material";
import HotelHeader from "./HotelHeader";
import HotelConsolidationDatagrid from "./HotelConsolidationDatagrid";
import HotelVoucherDetailsModal from "./HotelVoucherDetailsModal";
import HotelHeaderActions from "./HotelHeaderActions/HotelHeaderActions";
import ApproveVoucherDialog from "../../../../../../components/Dialog/ApproveVoucherDialog";
import BulkConsolidationActionBar from "../../Bulkconsolidationactionbar";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { VoucherExtractedData } from "../../../../../../intefaces/InvoiceTypeInterface";
import { useHotelConsolidationLogic } from "./Usehotelconsolidationlogic";
import { useQueryClient } from "@tanstack/react-query";

export interface HotelGroupDto {
  hotel_details: VoucherExtractedData;
  consolidation_list: any[];
  hotel_id: number;
}

interface HotelConsolidationListProps {
  data: HotelGroupDto[];
  tripDto: any;
  selectedIdsMap: Record<string, number[]>;
  VoucherExpenseTableColumns: any[];
  onRowClick: (params: any) => void;
  onSelectionChange: (selectionModel: any) => void;
  onApprove: () => void;
  onReject: () => void;
  selecedData?: any;
  displayedConsolidatedList: any[];
  fetchTrips?: () => void;
  category?: string;
  date?: string;
  consolidatedList?: any[];
  matchedVoucherList?: any[];
  fromNonTrip?: boolean;
  fetchInvoiceGroups?: () => void;
  claimedAmount?: string;
  onApproveNotification?: (data: any) => void;
  tabkey?: string;
  onRevertQuery?: () => void;
  differentVoucherMap?: Record<number, any>;
  onViewVoucher?: any;
}

const HotelConsolidationList = memo<HotelConsolidationListProps>((p) => {
  const {
    data,
    tripDto,
    selectedIdsMap,
    onRowClick,
    onSelectionChange,
    displayedConsolidatedList,
    fetchTrips,
    category,
    date,
    matchedVoucherList,
    fromNonTrip,
    fetchInvoiceGroups,
    claimedAmount,
    onApproveNotification,
    tabkey,
    onRevertQuery,
    differentVoucherMap,
  } = p;

  const {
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

    // Single-hotel handlers
    handleApprove,
    handleSendQuery,
    handleSendApprover,

    // Bulk
    selectedHotelIds,
    handleHotelSelect,   // ← NEW
    clearBulkSelection,
    selectAll,
    selectableCount,
    handleBulkApprove,
    handleBulkReject,

    // Utility
    areAllApproved,
  } = useHotelConsolidationLogic({
    data,
    tripDto,
    fetchTrips,
    onApproveNotification,
    differentVoucherMap,
  });

  return (
    <>
      {/* ── Custom Alert ── */}
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert((prev) => ({ ...prev, open: false }))}
      />

      {/* ── Glass bulk action bar ── */}
      <BulkConsolidationActionBar
        selectedCount={selectedHotelIds.size}
        totalCount={selectableCount}
        onApproveAll={handleBulkApprove}
        onRejectAll={handleBulkReject}
        onClearAll={clearBulkSelection}
        onSelectAll={selectAll}
      />

      {data.map((group) => {
        const isSelected = selectedHotelIds.has(group.hotel_id);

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
                tripDto={tripDto}
                differentVoucherMap={differentVoucherMap}
                // ── NEW checkbox props ──
                selectable={
                  !areAllApproved(group.consolidation_list) &&
                  group.consolidation_list[0].voucher_list[0].action_type !== "X"  // ← add this
                }
                checked={isSelected}
                onCheckChange={(checked) => handleHotelSelect(group.hotel_id, checked)}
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
                  selectedIdsMap={selectedIdsMap}
                  onRowClick={onRowClick}
                  onSelectionChange={onSelectionChange}
                  differentVoucherMap={differentVoucherMap}
                  getRowId={(row) => row.consolidation_id}
                  getRowClassName={(params) => {
                    const claimed = params.row.claimed_amount ?? 0;
                    const eligibility = params.row.eligibility_amount ?? 0;
                    return claimed > eligibility ? "row-over-limit" : "row-within-limit";
                  }}
                />
              </Box>

              {!isSelected && (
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
                    group.hotel_details.approved_amount != null && Number(group.hotel_details.approved_amount) !== 0
                      ? Number(group.hotel_details.approved_amount)
                      : Number(group.hotel_details.claimed_amount) || 0
                  }
                  disabled={areAllApproved(group.consolidation_list)}
                  expenseStatus={group.consolidation_list[0].voucher_list[0].action_type}
                  taskId={group.consolidation_list[0].voucher_list[0].task_id}
                  nextTaskId={group.consolidation_list[0].voucher_list[0].next_task_id}
                />
              )}
            </Box>
          </Fragment>
        );
      })}

      {/* ── Single-hotel approve dialog only ── */}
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