import React, { useMemo } from "react";
import { Box, Paper, useTheme } from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import ConsolidatedHeader from "./consolidationDetalis/ConsolidatedHeader";
import {
  prepareConsolidationForWorkflow,
  prepareVoucherForWorkflow,
} from "../../../../components/utis/prepareVoucherForApproval";
import { PostWorkflowAction } from "../../../../server/api/postWorkflowAction";
import DetailsVoucher from "./consolidationDetalis/TableDetails";
import VoucherModals from "./consolidationDetalis/VoucherModals";
import useVoucherApproval from "./hooks/useVoucherHandlers";
import HotelConsolidationList from "./HotelConsolidationList/HotelConsolidationList";
import { buildDifferentVoucherMap } from "../../../../components/utis/buildDifferentVoucherMap";
import { buildHotelDifferentVoucherMap } from "../../../../components/utis/buildHotelDifferentVoucherMap";

interface VoucherExpenseGridProps {
  filteredRows: any[];
  columns: GridColDef[];
  onApprove: () => void;
  onReject: (row: any) => void;
  consolidation?: any;
  onApprovedAmountChange?: (value: number | string) => void;
  fetchInvoiceGroups?: () => void;
  setOpenVoucherModal?: (open: boolean) => void;
  invoiceGroups?: any;
  handleViewVoucher?: any;
  activeTab?: number;
  activeSubTab?: number;
  onViewVoucher?: any;
  onApproveNotification?: (payload: any) => void;
  // Bulk selection
  isSelected?: boolean;
  onSelectionChange?: (checked: boolean) => void;
  // ── Hotel checkbox selection (lifted to NonTripList) ──
  selectedHotelIds?: Set<number>;
  onHotelSelect?: (hotelId: number, checked: boolean) => void;
}

const NonTripCard: React.FC<VoucherExpenseGridProps> = ({
  filteredRows,
  columns,
  onApprove,
  onReject,
  consolidation,
  activeTab,
  activeSubTab,
  onApprovedAmountChange,
  fetchInvoiceGroups,
  setOpenVoucherModal,
  invoiceGroups,
  handleViewVoucher,
  onViewVoucher,
  onApproveNotification,
  isSelected = false,
  onSelectionChange,
  // ── NEW ──
  selectedHotelIds,
  onHotelSelect,
}) => {
  const differentVoucherMap = useMemo(
    () => buildDifferentVoucherMap(consolidation.non_hotel_consolidations, false),
    [consolidation.non_hotel_consolidation]
  );

  const hotelDifferentVoucherMap = useMemo(
    () => buildHotelDifferentVoucherMap(consolidation),
    [consolidation]
  );

  const theme = useTheme();

  const {
    selectedIds,
    openApproveDialog,
    openRejectedModal,
    approveData,
    rejectData,
    handleApprove,
    handleReject,
    handleApproveSubmit,
    handleRejectSubmit,
    handleSelectionChange,
    setOpenApproveDialog,
    setOpenRejectedModal,
  } = useVoucherApproval({
    consolidation,
    fetchInvoiceGroups,
    prepareConsolidationForWorkflow,
    prepareVoucherForWorkflow,
    PostWorkflowAction,
    filteredRows,
    setOpenVoucherModal,
  });

  const isHotelTab = activeSubTab === 1;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 1.5,
        borderRadius: 3,
        mt: "16px !important",
        border: `2px solid ${isSelected ? theme.palette.primary.dark : theme.palette.primary.main}`,
        boxShadow: isSelected ? `0 0 0 3px ${theme.palette.primary.light}40` : undefined,
        transition: "box-shadow 0.2s, border-color 0.2s",
        position: "relative",
      }}
    >
      {isHotelTab ? (
        <HotelConsolidationList
          data={consolidation}
          differentVoucherMap={hotelDifferentVoucherMap}
          onViewVoucher={onViewVoucher}
          tabkey={activeSubTab === 1 ? "hotel" : "nonhotel"}
          isTrip={activeTab === 1}
          displayedConsolidatedList={consolidation || []}
          fetchInvoiceGroups={fetchInvoiceGroups}
          onApproveNotification={(data) => onApproveNotification?.(data)}
          onRevertQuery={() => onApproveNotification?.(null)}
          isBulkSelected={isSelected}
          // ── passes lifted state down into HotelConsolidationList ──
          selectedHotelIds={selectedHotelIds}
          onHotelSelect={onHotelSelect}
        />
      ) : (
        <>
          <ConsolidatedHeader
            consolidation={consolidation}
            submittedBy={filteredRows[0]?.employee_name}
            submittedDate={filteredRows[0]?.submitted_date}
            onApprove={onApprove}
            onReject={onReject}
            onApprovedAmountChange={onApprovedAmountChange}
          />
          <DetailsVoucher
            filteredRows={filteredRows}
            invoiceGroups={invoiceGroups}
            columns={columns}
            handleSelectionChange={handleSelectionChange}
            selectedIds={selectedIds}
            handleApprove={handleApprove}
            handleReject={handleReject}
            handleViewVoucher={handleViewVoucher}
            isBulkSelected={isSelected}
          />
        </>
      )}

      <Box>
        <VoucherModals
          openRejectedModal={openRejectedModal}
          setOpenRejectedModal={setOpenRejectedModal}
          openApproveDialog={openApproveDialog}
          consolidation={consolidation}
          setOpenApproveDialog={setOpenApproveDialog}
          handleRejectSubmit={handleRejectSubmit}
          handleApproveSubmit={handleApproveSubmit}
          rejectData={rejectData}
          approveData={approveData}
        />
      </Box>
    </Paper>
  );
};

export default NonTripCard;