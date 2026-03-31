import React, { useState, memo, useMemo } from "react";
import { Box, Paper } from "@mui/material";
import TripContent from "./TripContent";
import TripDialogs from "./TripDialogs";
import { useTripCardLogic } from "./useTripCardLogic";
import TripHeader from "../TripHeader/TripHeader";
import PerDMHeader from "../TripHeader/PerDMHeader";
import { buildDifferentVoucherMap } from "../../../../../components/utis/buildDifferentVoucherMap";

interface TripCardProps {
  exceptionReason: string;
  expanded: boolean;
  handleExpand: () => void;
  VoucherExpenseTableColumns: any[];
  selectedRows: number[];
  tripDto: any;
  fetchTrips?: () => Promise<void>;
  setOpenVoucherModal?: (open: boolean) => void;
  onRowUpdate?: (row: any) => void;
  selecedData?: any;
  consolidatedList?: any[];

  onTabChange?: (tabKey: "hotel" | "nonhotel") => void;

  selectedTripDto?: any;
  onApproveNotification?: (payload: any) => void;
  onViewVoucher?: any
}

const TripCard = memo<TripCardProps>(({
  exceptionReason,
  setOpenVoucherModal,
  tripDto,
  expanded,
  fetchTrips,
  handleExpand,
  VoucherExpenseTableColumns,
  onRowUpdate,
  selecedData,
  consolidatedList,
  onTabChange,
  selectedTripDto,
  onApproveNotification,
  onViewVoucher
}) => {
  const {
    // State
    selectedIdsMap,
    openApproveDialog,
    openRejectedModal,
    approveData,
    rejectData,
    approveSource,
    rejectSource,

    // Handlers
    handleRowClick,
    handleSelectionChange,
    handleApprove,
    handleReject,
    handleBulkApprove,   // ← new
    handleBulkReject,
    handleApproveSubmit,
    handleRejectSubmit,
    setOpenApproveDialog,
    setOpenRejectedModal,
  } = useTripCardLogic({
    tripDto,
    fetchTrips,
    setOpenVoucherModal,
    onRowUpdate
  });
  const [nonHotelVoucherMap, setNonHotelVoucherMap] = useState<Record<number, boolean>>({});

  const isFinalizedHotel = (tripDto?.hotel || []).every((cons: any) =>
    (cons?.voucher_list || []).every((voucher: any) =>
      ['A', 'R', 'Q'].includes(voucher?.action_type)
    )
  );

  const isFinalizedNonHotel = (tripDto?.nonhotel || []).every((cons: any) =>
    (cons?.voucher_list || []).every((voucher: any) =>
      ['A', 'R', 'Q'].includes(voucher?.action_type)
    )
  );

  // Final check: both hotel and nonhotel must be finalized
  const isFinalized = isFinalizedHotel && isFinalizedNonHotel;
  const activeTrip = selectedTripDto || tripDto;
  const nonHotelData = useMemo(
    () => (activeTrip?.nonhotel || []) as any[],
    [activeTrip?.nonhotel],
  );
  const differentVoucherMap = useMemo(
    () => buildDifferentVoucherMap(nonHotelData, false),
    [nonHotelData]
  );
  return (
    <Paper
      sx={{
        mb: 1,
        mt: 2,
        boxShadow: 4,
        borderRadius: 3,
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        "&:hover": {
          boxShadow: 6,
          transform: "scale(1.00)",
        },
      }}
    >
      {tripDto?.eligibility_type === "Per DM" &&
        tripDto?.nonhotel?.some((nh: any) =>
          nh.voucher_list?.some((v: any) => v.is_dummy === true)
        ) ? (
        <PerDMHeader
          perdmDto={tripDto}
          isFinalized={isFinalized}
          onApprove={handleApprove}
          onReject={handleReject}
          fetchTrips={fetchTrips}
        />
      ) : (
        <TripHeader
          tripDto={tripDto}
          exceptionReason={exceptionReason}
          expanded={expanded}
          handleExpand={handleExpand}
          isFinalized={isFinalized}
        />
      )}

      <TripContent
        expanded={expanded}
        tripDto={tripDto}
        selectedIdsMap={selectedIdsMap}
        VoucherExpenseTableColumns={VoucherExpenseTableColumns}
        onRowClick={handleRowClick}
        onViewVoucher={onViewVoucher}
        onSelectionChange={handleSelectionChange}
        onApprove={handleApprove}
        onReject={handleReject}
        onBulkApprove={handleBulkApprove}
        onBulkReject={handleBulkReject}
        selecedData={selecedData}
        fetchTrips={fetchTrips}
        onTabChange={(tabKey) => {
          if (onTabChange) {
            onTabChange(tabKey);
          }
        }
        }
        selectedTripDto={selectedTripDto}
        onApproveNotification={(data) => {
          if (onApproveNotification) {
            onApproveNotification(data);
          }
        }}
      />

      <TripDialogs
        openApproveDialog={openApproveDialog}
        openRejectedModal={openRejectedModal}
        approveData={approveData}
        rejectData={rejectData}
        approveSource={approveSource}
        rejectSource={rejectSource}
        onApproveSubmit={handleApproveSubmit}
        onRejectSubmit={handleRejectSubmit}
        onCloseApprove={() => setOpenApproveDialog(false)}
        onCloseReject={() => setOpenRejectedModal(false)}
        differentVoucherMap={differentVoucherMap}
      />
    </Paper>
  );
});

export default TripCard;
