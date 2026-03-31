import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  memo,
  useRef,
} from "react";
import { Box, Typography } from "@mui/material";
import { useTripListHandlers } from "./useTripListHandlers";
import AllDialogs from "../../../../components/All_Dialog/AllDialogs";
import LoadingBackdrop from "../../../../components/Loader/Loader";
import DuplicateImageDialog from "../../../../components/InvoiceExtractedDataFormats/Formats/Component/Duplicate/DuplicateImageDialogComponent";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import TripTabs from "../TripTabs";
import TripCard from "./ApprovedTripCard/TripCard";
import RevokeQueryDialog from "../RevokeQueryConfirmationDialog";
import { useTranslation } from "react-i18next";

interface TripListProps {
  tripId?: number;
  onDataAvailability?: (hasData: boolean) => void;
}

const TripList = memo<TripListProps>(({ tripId, onDataAvailability }) => {
  const {
    tripData,
    loading,
    expandedTripId,
    selectedRowsMap,
    openVoucherModal,
    selectedRow,
    openQueryDialog,
    category,
    date,
    queryData,
    openThreadDialog,
    conversation,
    nextConversation,
    nextQueryData,
    tripName,
    tripFromDate,
    tripToDate,
    answerText,
    alert,
    currentSubmittedDuplicateVoucher,
    currentVouchers,
    comparisonResult,
    originalData,
    currentTaskApprovedAmount,
    setAlert,
    setAnswerText,
    handleExpand,
    setOpenThreadDialog,
    handleSendQuery,
    setOpenQueryDialog,
    handleViewVoucher,
    handelLiquorIconClick,
    handleDuplicateVoucher,
    handleViewQueryVoucher,
    handleViewException,
    setOpenVoucherModal,
    VoucherExpenseTableColumns,
    fetchTrips,
    handleRevokeQuery,
    handleSendApprover,
    selectedTripDto,
    nextHasPendingParentQuery,
    hasPendingParentQuery,
  } = useTripListHandlers({ onDataAvailability });
  const { t } = useTranslation();
  const initialTripIdProcessed = useRef(false);
  const [selecedData, setSelectedData] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeDialogRow, setRevokeDialogRow] = useState<any>(null);

  const [consoliList, setConsoliList] = useState<any[]>([]);

  const [selectedtabKey, setSelectedTabKey] = useState<string>();

  useEffect(() => {
    if (tripData.length === 0) return;

    if (tripId && !initialTripIdProcessed.current) {
      const match = tripData.find((trip) => parseInt(trip.trip_id) === tripId);
      if (match) {
        const isInFirstTab = match.step_sequence_id === 1;
        if (!isInFirstTab) setActiveTab(1);
        handleExpand(tripId, match, true);
        initialTripIdProcessed.current = true;
      }
    }
  }, [tripId, tripData, handleExpand]);

  const handleTabChange = useCallback(
    (_: React.SyntheticEvent, newValue: number) => {
      setActiveTab(newValue);
    },
    [],
  );

  const filteredTrips = useMemo(() => {
    const tab1Trips = [];
    const tab2Trips = [];

    for (const trip of tripData) {
      const tripData = { trip };
      if (trip.step_sequence_id === 1) {
        tab1Trips.push(tripData);
      } else {
        tab2Trips.push(tripData);
      }
    }

    return [tab1Trips, tab2Trips];
  }, [tripData]);

  useEffect(() => {
    if (filteredTrips[0].length === 0 && filteredTrips[1].length > 0) {
      setActiveTab(1);
    }
  }, [filteredTrips]);

  useEffect(() => {
    initialTripIdProcessed.current = false;
  }, [tripId]);

  const handleRowUpdate = useCallback((row: any) => {
    setSelectedData(row);
  }, []);

  const memoizedVoucherExpenseTableColumns = useCallback(
    (trip: any) => {
      return VoucherExpenseTableColumns({
        t,
        onViewVoucher: (voucher: any) => {
          handleViewVoucher(voucher, trip, trip.consolidation_list);
        },
        onLiquorIconClick: (voucher: any) =>
          handelLiquorIconClick(voucher, trip, trip.consolidation_list),
        onViewException: handleViewException,
        onQueryVoucher: handleViewQueryVoucher,
        onDuplicateIconClick: (voucher: any) => {
          setDialogOpen(true);
          handleDuplicateVoucher({ id: voucher.id });
        },
        onRevokeQuery: (row: any) => {
          setRevokeDialogOpen(true);
          setRevokeDialogRow(row);
        },
      });
    },
    [
      handleViewVoucher,
      handelLiquorIconClick,
      handleViewException,
      handleViewQueryVoucher,
      handleDuplicateVoucher,
      setDialogOpen,
    ],
  );

  useEffect(() => {}, [selectedTripDto]);

  const renderTripCards = useCallback(
    (trips: any[]) => {
      return trips.map(({ trip }) => {
        const { trip_id } = trip;
        const isExpanded = expandedTripId === parseInt(trip_id);

        const handleTabChangeForThisTrip = (tabKey: any) => {
          if (!isExpanded) {
            return;
          }
          setConsoliList(trip[tabKey] || []);
          setSelectedTabKey(tabKey);
        };

        return (
          <TripCard
            key={trip_id}
            tripDto={trip}
            fetchTrips={fetchTrips}
            exceptionReason={trip.remarks || "None"}
            setOpenVoucherModal={setOpenVoucherModal}
            expanded={isExpanded}
            onViewVoucher={handleViewVoucher}
            handleExpand={() => handleExpand(parseInt(trip_id), trip)}
            VoucherExpenseTableColumns={memoizedVoucherExpenseTableColumns(
              trip,
            )}
            selectedRows={selectedRowsMap[parseInt(trip_id)] || []}
            onRowUpdate={handleRowUpdate}
            selecedData={selecedData}
            onTabChange={handleTabChangeForThisTrip}
            selectedTripDto={selectedTripDto}
            onApproveNotification={(data) => {
              fetchTrips();
            }}
          />
        );
      });
    },
    [
      expandedTripId,
      selectedRowsMap,
      fetchTrips,
      setOpenVoucherModal,
      handleExpand,
      memoizedVoucherExpenseTableColumns,
      handleRowUpdate,
    ],
  );

  return (
    <Box>
      <LoadingBackdrop open={loading} />

      <TripTabs
        activeTab={activeTab}
        handleTabChange={handleTabChange}
        filteredTrips={filteredTrips}
      />
      {!loading && (
        <Box>
          {activeTab === 0 &&
            (filteredTrips[0] && filteredTrips[0].length > 0 ? (
              renderTripCards(filteredTrips[0])
            ) : (
              <Box
                sx={{
                  height: 300,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px dashed",
                  borderColor: "grey.400",
                  borderRadius: 2,
                  bgcolor: "grey.50",
                  color: "text.secondary",
                  gap: 1,
                  mt: 2,
                }}
              >
                <Typography variant="h6" color="text.primary">
                  {t("EmptyDataField.NoTripFound")}
                </Typography>
              </Box>
            ))}

          {activeTab === 1 &&
            (filteredTrips[1] && filteredTrips[1].length > 0 ? (
              renderTripCards(filteredTrips[1])
            ) : (
              <Box
                sx={{
                  height: 300,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px dashed",
                  borderColor: "grey.400",
                  borderRadius: 2,
                  bgcolor: "grey.50",
                  color: "text.secondary",
                  gap: 1,
                  mt: 2,
                }}
              >
                <Typography variant="h6" color="text.primary">
                  {t("EmptyDataField.NoTripFound")}
                </Typography>
              </Box>
            ))}
        </Box>
      )}
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />

      <RevokeQueryDialog
        open={revokeDialogOpen}
        onClose={() => setRevokeDialogOpen(false)}
        onConfirm={() => {
          handleRevokeQuery(revokeDialogRow?.task_id);
          setRevokeDialogOpen(false);
          setRevokeDialogRow(null);
        }}
      />

      {dialogOpen && (
        <DuplicateImageDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          duplicateSubmittedVoucherData={currentSubmittedDuplicateVoucher}
          Currentdata={currentVouchers}
          PreviousData={null}
          duplicateDraftVouchersData={[]}
          fromApproverView={true}
        />
      )}

      <AllDialogs
        isQueryFetchComplete={true}
        comparisonResult={comparisonResult}
        originalData={originalData}
        openThreadDialog={openThreadDialog}
        matchedVoucherList={[]}
        setOpenThreadDialog={setOpenThreadDialog}
        conversation={conversation}
        nextConversation={nextConversation}
        nextHasPendingParentQuery={nextHasPendingParentQuery}
        hasPendingParentQuery={hasPendingParentQuery}
        nextQueryData={nextQueryData}
        tripName={tripName}
        tripFromDate={tripFromDate}
        tripToDate={tripToDate}
        selecedData={selecedData}
        answerText={answerText}
        setAnswerText={setAnswerText}
        queryData={queryData}
        category={category ?? undefined}
        date={date ?? undefined}
        selectedTripDto={selectedTripDto}
        claimedAmount={undefined}
        openVoucherModal={openVoucherModal}
        setOpenVoucherModal={setOpenVoucherModal}
        onSendApprover={(
          approvedAmount: number,
          queryResponse: string,
          queryId: number,
        ) =>
          handleSendApprover(
            approvedAmount,
            queryResponse,
            selectedTripDto?.consolidation_list || [],
            queryId,
          )
        }
        currentTaskApprovedAmount={currentTaskApprovedAmount}
        fetchTrips={fetchTrips}
        selectedRow={selectedRow}
        consolidatedList={consoliList}
        openQueryDialog={openQueryDialog}
        setOpenQueryDialog={setOpenQueryDialog}
        handleSendQuery={(comment) => handleSendQuery(comment, consoliList)}
        onApproveNotification={(data) => {
          fetchTrips();
          setOpenVoucherModal(false);
        }}
        tabkey={selectedtabKey}
      />
    </Box>
  );
});

TripList.displayName = "TripList";

export default TripList;
