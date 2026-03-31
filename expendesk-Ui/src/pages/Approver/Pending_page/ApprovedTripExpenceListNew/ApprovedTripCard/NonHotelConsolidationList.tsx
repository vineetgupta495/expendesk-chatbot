import { memo, useState, useCallback, useMemo } from "react";
import { Box } from "@mui/material";
import ConsolidationItem from "./ConsolidationItem";
import BulkConsolidationActionBar from "../Bulkconsolidationactionbar";

interface NonHotelConsolidationListProps {
  data: any[];
  hotelData?: any[];
  selectedIdsMap: Record<string, number[]>;
  VoucherExpenseTableColumns: any[];
  onRowClick: (params: any) => void;
  onSelectionChange: (selectionModel: any) => void;
  onApprove: () => void;
  onReject: () => void;
  onBulkApprove: (consolidationIds: number[]) => void;
  onBulkReject: (consolidationIds: number[], reason: string) => void;
  selecedData?: any;
  displayedConsolidatedList: any[];
  fetchTrips?: () => void;
  differentVoucherMap?: any;
  onViewVoucher?: any;
}

const isEligible = (voucher: any) => {
  const { is_hotel, action_type, voucher_expense_status } = voucher;
  if (voucher_expense_status === 'Q' || action_type === 'X') return false;
  return !is_hotel && ['S', 'Q'].includes(action_type);
};

const hasEligibleVouchers = (item: any) =>
  Array.isArray(item.voucher_list) && item.voucher_list.some(isEligible);

const NonHotelConsolidationList = memo<NonHotelConsolidationListProps>((p) => {
  const {
    data,
    hotelData,
    selectedIdsMap,
    VoucherExpenseTableColumns,
    onRowClick,
    onSelectionChange,
    onApprove,
    onReject,
    onBulkApprove,
    onBulkReject,
    selecedData,
    displayedConsolidatedList,
    fetchTrips,
    differentVoucherMap,
    onViewVoucher,
  } = p;

  const [selectedConsolidationIds, setSelectedConsolidationIds] = useState<Set<number>>(new Set());

  // Only consolidations that actually have selectable vouchers
  const selectableItems = useMemo(
    () => data.filter(hasEligibleVouchers),
    [data]
  );

  const handleConsolidationSelect = useCallback(
    (ids: number | number[], selected: boolean) => {
      const idArray = Array.isArray(ids) ? ids : [ids];
      setSelectedConsolidationIds((prev) => {
        const next = new Set(prev);
        idArray.forEach((id) => (selected ? next.add(id) : next.delete(id)));
        return next;
      });
    },
    []
  );

  const clearAll = useCallback(() => setSelectedConsolidationIds(new Set()), []);

  // Select ALL — only eligible consolidations
  const selectAll = useCallback(() => {
    setSelectedConsolidationIds(
      new Set(selectableItems.map((item) => item.consolidation_id))
    );
  }, [selectableItems]);

  const handleBulkApprove = useCallback(() => {
    onBulkApprove([...selectedConsolidationIds]);
    clearAll();
  }, [selectedConsolidationIds, onBulkApprove, clearAll]);

  const handleBulkReject = useCallback((reason: string) => {
    onBulkReject([...selectedConsolidationIds], reason);
    clearAll();
  }, [selectedConsolidationIds, onBulkReject, clearAll]);

  return (
    <Box>
      <BulkConsolidationActionBar
        selectedCount={selectedConsolidationIds.size}
        totalCount={selectableItems.length}   // only eligible count shown in "Select All (N)"
        onApproveAll={handleBulkApprove}
        onRejectAll={handleBulkReject}
        onClearAll={clearAll}
        onSelectAll={selectAll}
      />

      {data.map((item) => (
        <Box key={item.consolidation_id} mb={2}>
          <ConsolidationItem
            item={item}
            selectedIdsMap={selectedIdsMap}
            VoucherExpenseTableColumns={VoucherExpenseTableColumns}
            onRowClick={onRowClick}
            onSelectionChange={onSelectionChange}
            onApprove={onApprove}
            onReject={onReject}
            selecedData={selecedData}
            consolidatedList={displayedConsolidatedList}
            fetchTrips={fetchTrips}
            hotelData={hotelData}
            differentVoucherMap={differentVoucherMap}
            onViewVoucher={onViewVoucher}
            isConsolidationSelected={selectedConsolidationIds.has(item.consolidation_id)}
            onConsolidationSelect={handleConsolidationSelect}
          />
        </Box>
      ))}
    </Box>
  );
});

export default NonHotelConsolidationList;