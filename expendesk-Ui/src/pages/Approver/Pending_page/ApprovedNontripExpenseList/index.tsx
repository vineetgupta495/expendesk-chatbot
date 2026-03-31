import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Stack, Box, Typography } from "@mui/material";
import NonTripCard from "./ApprovedNonTripCard";
import VoucherExpenseTableColumns from "../../../../components/utis/approverVoucherColumn";
import AllDialogs from "../../../../components/All_Dialog/AllDialogs";
import LoadingBackdrop from "../../../../components/Loader/Loader";
import DuplicateImageDialog from "../../../../components/InvoiceExtractedDataFormats/Formats/Component/Duplicate/DuplicateImageDialogComponent";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import NonTripTabs from "../NonTripTabs";
import { useNonTripHandlers } from "./hooks/useNonTripVoucherHandlers";
import RevokeQueryDialog from "../RevokeQueryConfirmationDialog";
import { useTranslation } from "react-i18next";
import BulkConsolidationActionBar from "../ApprovedTripExpenceListNew/Bulkconsolidationactionbar";
import { useBulkConsolidationAction } from "./hooks/Usebulkconsolidationaction";
import { useBulkHotelAction, isHotelGroupActionable } from "../ApprovedNontripExpenseList/hooks/Usebulkhotelaction";

const NonTripList = () => {
  const {
    invoiceGroups,
    openVoucherModal,
    selectedRow,
    openQueryDialog,
    loading,
    alert,
    setAlert,
    category,
    claimedAmount,
    consolidatedList,
    fromNonTrip,
    queryData,
    openThreadDialog,
    isQueryFetchComplete,
    conversation,
    tripName,
    answerText,
    currentSubmittedDuplicateVoucher,
    currentVouchers,
    selecedData,
    comparisonResult,
    originalData,
    nextConversation,
    hasPendingParentQuery,
    nextHasPendingParentQuery,
    currentTaskApprovedAmount,
    tripFromDate,
    tripToDate,
    setOpenThreadDialog,
    setAnswerText,
    handleViewVoucher,
    handleViewException,
    handleDuplicateVoucher,
    handleViewQueryVoucher,
    handleSendQuery,
    handleViewRejectVoucher,
    setOpenVoucherModal,
    setOpenQueryDialog,
    handleTriggerApprove,
    fetchInvoiceGroups,
    handleRevokeQuery,
    handleSendApprover,
  } = useNonTripHandlers();

  const { t } = useTranslation();

  const {
    loading: bulkLoading,
    alert: bulkAlert,
    setAlert: setBulkAlert,
    handleBulkApprove,
    handleBulkReject,
  } = useBulkConsolidationAction({ fetchInvoiceGroups });

  const {
    loading: bulkHotelLoading,
    alert: bulkHotelAlert,
    setAlert: setBulkHotelAlert,
    handleBulkHotelApprove,
    handleBulkHotelReject,
  } = useBulkHotelAction({ fetchInvoiceGroups });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const [consolidatedApprovedAmounts, setConsolidatedApprovedAmounts] = useState<Record<number, number>>({});
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeDialogRow, setRevokeDialogRow] = useState<any>(null);
  const [selectedConsolidationIds, setSelectedConsolidationIds] = useState<Set<number>>(new Set());

  const handleDialogOpen = useCallback(() => setDialogOpen(true), []);
  const handleDialogClose = useCallback(() => setDialogOpen(false), []);

  const handleSubTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveSubTab(newValue);
  }, []);

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setActiveSubTab(0);
    setSelectedConsolidationIds(new Set());
  }, []);

  const handleAlertClose = useCallback(() => {
    setAlert({ ...alert, open: false });
  }, [alert, setAlert]);

  const handleBulkAlertClose = useCallback(() => {
    setBulkAlert({ ...bulkAlert, open: false });
  }, [bulkAlert, setBulkAlert]);

  const handleBulkHotelAlertClose = useCallback(() => {
    setBulkHotelAlert({ ...bulkHotelAlert, open: false });
  }, [bulkHotelAlert, setBulkHotelAlert]);

  const filteredInvoiceGroups = useMemo(() => {
    const group = Array.isArray(invoiceGroups) ? invoiceGroups[0] || {} : invoiceGroups || {};
    const nonHotel = group.non_hotel_consolidations || [];
    const hotel = group.hotel_consolidations || [];

    const hotelDirect = hotel.filter((h: any) => {
      const firstConsolidation = h.consolidation_list?.[0];
      return firstConsolidation?.step_sequence_id === 1;
    });

    const hotelIndirect = hotel.filter((h: any) => {
      const firstConsolidation = h.consolidation_list?.[0];
      return firstConsolidation?.step_sequence_id !== 1;
    });

    return [
      {
        non_hotel: nonHotel.filter((x: any) => x.step_sequence_id === 1),
        hotel: hotelDirect,
      },
      {
        non_hotel: nonHotel.filter((x: any) => x.step_sequence_id !== 1),
        hotel: hotelIndirect,
      },
    ];
  }, [invoiceGroups]);

  const getSubTabCounts = useCallback((tabData: any) => ({
    generalCount: tabData?.non_hotel?.length || 0,
    hotelCount: tabData?.hotel?.length || 0,
  }), []);

  const getMainTabCounts = useMemo(() => [
    (filteredInvoiceGroups[0]?.non_hotel?.length || 0) + (filteredInvoiceGroups[0]?.hotel?.length || 0),
    (filteredInvoiceGroups[1]?.non_hotel?.length || 0) + (filteredInvoiceGroups[1]?.hotel?.length || 0),
  ], [filteredInvoiceGroups]);

  const currentSubTabCounts = useMemo(() =>
    getSubTabCounts(filteredInvoiceGroups[activeTab]),
    [filteredInvoiceGroups, activeTab, getSubTabCounts]
  );

  useEffect(() => {
    if (getMainTabCounts[0] === 0 && getMainTabCounts[1] > 0) setActiveTab(1);
  }, [getMainTabCounts]);

  useEffect(() => {
    if (currentSubTabCounts.generalCount === 0 && currentSubTabCounts.hotelCount > 0) setActiveSubTab(1);
    else if (currentSubTabCounts.hotelCount === 0 && currentSubTabCounts.generalCount > 0) setActiveSubTab(0);
  }, [currentSubTabCounts]);

  useEffect(() => {
    setSelectedConsolidationIds(new Set());
  }, [activeTab, activeSubTab]);

  const columns = useMemo(() =>
    VoucherExpenseTableColumns({
      t,
      onViewVoucher: handleViewVoucher,
      onViewException: handleViewException,
      onQueryVoucher: handleViewQueryVoucher,
      onDuplicateIconClick: (voucher) => { handleDialogOpen(); handleDuplicateVoucher({ id: voucher.id }); },
      onLiquorIconClick: handleViewVoucher,
      onRevokeQuery: (row: any) => { setRevokeDialogOpen(true); setRevokeDialogRow(row); },
    }), [handleViewVoucher, handleViewException, handleViewQueryVoucher, handleDialogOpen, handleDuplicateVoucher]
  );

  const handleApprovedAmountChange = useCallback((consolidationId: number) => (value: number | string) => {
    const parsed = typeof value === "string" ? parseFloat(value) : value;
    setConsolidatedApprovedAmounts(prev => ({ ...prev, [consolidationId]: isNaN(parsed) ? 0 : parsed }));
  }, []);

  const createCardHandlers = useCallback((consolidation: any) => ({
    onApprove: () => handleTriggerApprove({
      consolidation_id: consolidation.consolidation_id,
      consolidation_list: invoiceGroups?.consolidation_list || [],
      voucher_list: consolidation.voucher_list,
      expense_type: consolidation.expense_type,
      remarks: consolidation.remarks || "—",
      consolidatedApprovedAmounts,
    }),
    onReject: () => handleViewRejectVoucher({
      consolidation_id: consolidation.consolidation_id,
      consolidation_list: invoiceGroups?.consolidation_list || [],
      voucher_list: consolidation.voucher_list,
      expense_type: consolidation.expense_type,
      remarks: consolidation.remarks || "—",
      consolidatedApprovedAmounts,
    }),
    onApprovedAmountChange: handleApprovedAmountChange(consolidation.consolidation_id),
  }), [handleTriggerApprove, handleViewRejectVoucher, handleApprovedAmountChange, invoiceGroups, consolidatedApprovedAmounts]);

  // ── Unified selection handler for both general and hotel sub-tabs ──
  const handleConsolidationSelect = useCallback((id: number, checked: boolean) => {
    setSelectedConsolidationIds(prev => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  }, []);

  const currentData = useMemo(() => {
    const tabData = filteredInvoiceGroups[activeTab];
    if (!tabData) return [];
    return activeSubTab === 0 ? (tabData.non_hotel || []) : (tabData.hotel || []);
  }, [filteredInvoiceGroups, activeTab, activeSubTab]);

  const selectableConsolidations = useMemo(() => {
    if (activeSubTab === 0) {
      return currentData.filter((consolidation: any) => {
        const vouchers: any[] = consolidation.voucher_list || [];
        return vouchers.some((v: any) => v.action_type !== "A" && v.action_type !== "X");
      });
    }
    return currentData.filter((group: any) => isHotelGroupActionable(group));
  }, [activeSubTab, currentData]);

  const totalSelectableCount = selectableConsolidations.length;

  const selectedCount = useMemo(() => {
    if (activeSubTab === 0) {
      return selectableConsolidations.filter((c: any) =>
        selectedConsolidationIds.has(c.consolidation_id)
      ).length;
    }
    return selectableConsolidations.filter((g: any) =>
      selectedConsolidationIds.has(g.hotel_id)
    ).length;
  }, [selectableConsolidations, selectedConsolidationIds, activeSubTab]);

  const handleSelectAll = useCallback(() => {
    if (activeSubTab === 0) {
      setSelectedConsolidationIds(new Set(selectableConsolidations.map((c: any) => c.consolidation_id)));
    } else {
      setSelectedConsolidationIds(new Set(selectableConsolidations.map((g: any) => g.hotel_id)));
    }
  }, [selectableConsolidations, activeSubTab]);

  const handleClearAll = useCallback(() => setSelectedConsolidationIds(new Set()), []);

  const onBulkApprove = useCallback(async () => {
    if (activeSubTab === 0) {
      const selected = selectableConsolidations.filter((c: any) =>
        selectedConsolidationIds.has(c.consolidation_id)
      );
      await handleBulkApprove(selected);
    } else {
      const selected = selectableConsolidations.filter((g: any) =>
        selectedConsolidationIds.has(g.hotel_id)
      );
      await handleBulkHotelApprove(selected);
    }
    setSelectedConsolidationIds(new Set());
  }, [activeSubTab, selectableConsolidations, selectedConsolidationIds, handleBulkApprove, handleBulkHotelApprove]);

  const onBulkReject = useCallback(async (reason: string) => {
    if (activeSubTab === 0) {
      const selected = selectableConsolidations.filter((c: any) =>
        selectedConsolidationIds.has(c.consolidation_id)
      );
      await handleBulkReject(selected, reason);
    } else {
      const selected = selectableConsolidations.filter((g: any) =>
        selectedConsolidationIds.has(g.hotel_id)
      );
      await handleBulkHotelReject(selected, reason);
    }
    setSelectedConsolidationIds(new Set());
  }, [activeSubTab, selectableConsolidations, selectedConsolidationIds, handleBulkReject, handleBulkHotelReject]);

  const renderNonTripCards = useCallback((groups: any[]) => {
    if (!Array.isArray(groups)) return [];

    return groups.map((consolidation: any, consIndex: number) => {
      const transformedRows = activeSubTab === 1
        ? consolidation.consolidation_list[0].voucher_list
        : consolidation.voucher_list;

      const handlers = createCardHandlers(consolidation);

      const cardKey = activeSubTab === 0
        ? consolidation.consolidation_id
        : consolidation.hotel_id;

      const isSelected = selectedConsolidationIds.has(cardKey);

      const isActionable = activeSubTab === 0
        ? (consolidation.voucher_list || []).some(
            (v: any) => v.action_type !== "A" && v.action_type !== "X"
          )
        : isHotelGroupActionable(consolidation);

      return (
        <NonTripCard
          key={cardKey || `consolidation-${consIndex}`}
          invoiceGroups={invoiceGroups}
          consolidation={consolidation}
          activeTab={activeTab}
          activeSubTab={activeSubTab}
          fetchInvoiceGroups={fetchInvoiceGroups}
          filteredRows={transformedRows || []}
          setOpenVoucherModal={setOpenVoucherModal}
          onViewVoucher={handleViewVoucher}
          columns={columns}
          onApprove={handlers.onApprove}
          onReject={handlers.onReject}
          onApprovedAmountChange={handlers.onApprovedAmountChange}
          handleViewVoucher={handleViewVoucher}
          onApproveNotification={() => fetchInvoiceGroups()}
          isSelected={isSelected}
          onSelectionChange={
            isActionable
              ? (checked: boolean) => handleConsolidationSelect(cardKey, checked)
              : undefined
          }
          // ── NEW: pass shared selectedConsolidationIds and unified handler ──
          selectedHotelIds={selectedConsolidationIds}
          onHotelSelect={
            isActionable
              ? (hotelId: number, checked: boolean) => handleConsolidationSelect(hotelId, checked)
              : undefined
          }
        />
      );
    });
  }, [
    columns, createCardHandlers, fetchInvoiceGroups, setOpenVoucherModal,
    handleViewVoucher, invoiceGroups, activeTab, activeSubTab,
    selectedConsolidationIds, handleConsolidationSelect,
  ]);

  const currentCards = useMemo(() => renderNonTripCards(currentData), [renderNonTripCards, currentData]);

  const consolidationList = useMemo(() => {
    const group = Array.isArray(invoiceGroups) ? invoiceGroups[0] || {} : invoiceGroups || {};
    return [...(group.non_hotel_consolidations || []), ...(group.hotel_consolidations || [])];
  }, [invoiceGroups]);

  return (
    <>
      <LoadingBackdrop open={loading || bulkLoading || bulkHotelLoading} />

      <NonTripTabs
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        handleTabChange={handleTabChange}
        handleSubTabChange={handleSubTabChange}
        mainTabCounts={getMainTabCounts}
        subTabCounts={currentSubTabCounts}
      />

      {totalSelectableCount > 0 && (
        <BulkConsolidationActionBar
          selectedCount={selectedCount}
          totalCount={totalSelectableCount}
          onApproveAll={onBulkApprove}
          onRejectAll={onBulkReject}
          onClearAll={handleClearAll}
          onSelectAll={handleSelectAll}
        />
      )}

      {!loading && (
        <Stack spacing={3} sx={{ mt: 2 }}>
          {currentCards && currentCards.length > 0 ? (
            currentCards
          ) : (
            <Box
              sx={{
                height: 300, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                border: "1px dashed", borderColor: "grey.400",
                borderRadius: 2, bgcolor: "grey.50", color: "text.secondary", gap: 1,
              }}
            >
              <Typography variant="h6" color="text.primary">
                {t("EmptyDataField.NoVouchersFound")}
              </Typography>
            </Box>
          )}
        </Stack>
      )}

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={handleAlertClose}
      />
      <CustomAlert
        open={bulkAlert.open}
        type={bulkAlert.type}
        message={bulkAlert.message}
        onClose={handleBulkAlertClose}
      />
      <CustomAlert
        open={bulkHotelAlert.open}
        type={bulkHotelAlert.type}
        message={bulkHotelAlert.message}
        onClose={handleBulkHotelAlertClose}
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

      <DuplicateImageDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        duplicateSubmittedVoucherData={currentSubmittedDuplicateVoucher}
        Currentdata={currentVouchers}
        PreviousData={null}
        duplicateDraftVouchersData={[]}
        fromApproverView={true}
      />

      <AllDialogs
        isQueryFetchComplete={isQueryFetchComplete}
        comparisonResult={comparisonResult}
        originalData={originalData}
        openThreadDialog={openThreadDialog}
        setOpenThreadDialog={setOpenThreadDialog}
        conversation={conversation}
        tripName={tripName}
        answerText={answerText}
        setAnswerText={setAnswerText}
        queryData={queryData}
        category={category ?? undefined}
        fromNonTrip={fromNonTrip}
        claimedAmount={claimedAmount ?? undefined}
        fetchInvoiceGroups={fetchInvoiceGroups}
        consolidatedList={consolidatedList}
        openVoucherModal={openVoucherModal}
        setOpenVoucherModal={setOpenVoucherModal}
        selectedRow={selectedRow}
        openQueryDialog={openQueryDialog}
        setOpenQueryDialog={setOpenQueryDialog}
        handleSendQuery={(comment: string) => handleSendQuery(comment, consolidationList)}
        selectedTripDto={null}
        selecedData={selecedData}
        nextConversation={nextConversation}
        hasPendingParentQuery={hasPendingParentQuery}
        nextHasPendingParentQuery={nextHasPendingParentQuery}
        currentTaskApprovedAmount={currentTaskApprovedAmount}
        tripFromDate={tripFromDate}
        tripToDate={tripToDate}
        onSendApprover={(approvedAmount: number, queryResponse: string, queryId: number) =>
          handleSendApprover(approvedAmount, queryResponse, consolidationList, queryId)
        }
      />
    </>
  );
};

export default React.memo(NonTripList);