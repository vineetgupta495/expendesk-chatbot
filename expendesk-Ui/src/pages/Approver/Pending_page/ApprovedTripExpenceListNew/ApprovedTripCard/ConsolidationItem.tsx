import { memo, useCallback, useMemo } from "react";
import { Box, Typography, Tooltip, IconButton } from "@mui/material";
import DataGridTable from "../../../../../components/DataGridaTable/DataGridTable";
import ConsolidatedInfoHeader from "../ConsolidatedInfoHeader/ConsolidatedInfoHeader";
import SelectionActionButtonTrip from "../SelectionActionButtonTrip";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

interface ConsolidationItemProps {
  item: any;
  selectedIdsMap: Record<string, number[]>;
  VoucherExpenseTableColumns: any[];
  onRowClick: (params: any) => void;
  onSelectionChange: (selectionModel: any) => void;
  onApprove: () => void;
  onReject: () => void;
  selecedData?: any;
  consolidatedList?: any[];
  fetchTrips?: () => void;
  hotelData?: any[];
  differentVoucherMap?: any;
  onViewVoucher?: any;
  isConsolidationSelected?: boolean;
  onConsolidationSelect?: (consolidationId: number | number[], selected: boolean) => void;
}

const ConsolidationItem = memo<ConsolidationItemProps>(({
  item,
  hotelData,
  selectedIdsMap,
  VoucherExpenseTableColumns,
  onRowClick,
  onSelectionChange,
  onApprove,
  onReject,
  selecedData,
  consolidatedList,
  fetchTrips,
  differentVoucherMap,
  onViewVoucher,
  isConsolidationSelected = false,
}) => {

  // ── 1. Merge consolidation items ─────────────────────────────────────────────
  const mergedItem = useMemo(() => {
    if (!consolidatedList || consolidatedList.length === 0) return item;

    const itemsToMerge = consolidatedList.filter(c => {
      if (item.eligibility_type_id === 2) {
        return (
          c.eligibility_type_id === item.eligibility_type_id &&
          c.consolidation_date  === item.consolidation_date &&
          c.to_date             === item.to_date &&
          c.expense_type_id     === item.expense_type_id
        );
      }
      if (item.eligibility_type_id === 3) {
        return (
          c.eligibility_type_id === item.eligibility_type_id &&
          c.consolidation_date  === item.consolidation_date
        );
      }
      return false;
    });

    if (itemsToMerge.length <= 1) return item;

    const sorted   = [...itemsToMerge].sort((a, b) => a.consolidation_id - b.consolidation_id);
    const baseItem = sorted[0];

    if (item.consolidation_id !== baseItem.consolidation_id) return null;

    return {
      ...baseItem,
      claimed_amount:  sorted.reduce((s, i) => s + (i.claimed_amount  || 0), 0),
      approved_amount: sorted.reduce((s, i) => s + (i.approved_amount || 0), 0),
      amount:          sorted.reduce((s, i) => s + (i.amount          || 0), 0),
      current_amount:  sorted.reduce((s, i) => s + (i.current_amount  || 0), 0),
      rejected_amount: sorted.reduce((s, i) => s + (i.rejected_amount || 0), 0),
      voucher_ids:     sorted.reduce((a, i) => [...a, ...(i.voucher_ids  || [])], [] as any[]),
      voucher_list:    sorted.reduce((a, i) => [...a, ...(i.voucher_list || [])], [] as any[]),
      merged_consolidation_ids: sorted.map(i => i.consolidation_id),
    };
  }, [item, consolidatedList]);

  // ── 2. Derived flags ─────────────────────────────────────────────────────────
  const hasVouchers = mergedItem !== null &&
    Array.isArray(mergedItem.voucher_list) &&
    mergedItem.voucher_list.length > 0;

  const hasRecalledVouchers = useMemo(
    () => mergedItem?.voucher_list?.some((v: any) => v.action_type === "X") ?? false,
    [mergedItem]
  );

  const hasSelectedVouchers = useMemo(() => {
    if (!mergedItem) return false;
    if (mergedItem.merged_consolidation_ids) {
      return mergedItem.merged_consolidation_ids.some((id: any) => selectedIdsMap[id]?.length > 0);
    }
    return selectedIdsMap[mergedItem.consolidation_id]?.length > 0;
  }, [selectedIdsMap, mergedItem]);

  const getRowId = useCallback((row: any) => {
    const baseId = `${mergedItem?.consolidation_id}-${row.voucher_id}`;
    if (row.hotel_voucher_detail_id) return `${baseId}-hotel-${row.hotel_voucher_detail_id}`;
    if (row.food_voucher_detail_id)  return `${baseId}-food-${row.food_voucher_detail_id}`;
    return baseId;
  }, [mergedItem?.consolidation_id]);

  const allEligibleRowIds = useMemo(() => {
    if (!hasVouchers || !mergedItem) return [];
    return mergedItem.voucher_list
      .filter((row: any) => {
        const { is_hotel, action_type, voucher_expense_status } = row;
        if (voucher_expense_status === 'Q' || action_type === 'X') return false;
        return !is_hotel && ['S', 'Q'].includes(action_type);
      })
      .map((row: any) => getRowId(row));
  }, [mergedItem, hasVouchers, getRowId]);

  const isVoucherEdited = useCallback((voucherId: number) =>
    differentVoucherMap?.[mergedItem?.consolidation_id]?.includes(voucherId),
    [mergedItem?.consolidation_id, differentVoucherMap]
  );

  const disabledCellSx = { color: 'gray', backgroundColor: '#f5f5f5', pointerEvents: 'none' } as const;
  const recalledRowSx  = { color: '#d32f2f', backgroundColor: '#ffebee', pointerEvents: 'none' } as const;

  const columnsWithEditIndicator = useMemo(() => {
    const editColumn = {
      field: "edit_indicator",
      headerName: "",
      width: 60,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        const isEdited   = params.row?.different === true || isVoucherEdited(params.row.voucher_id);
        const isDisabled = params.row.action_type === "A";
        const isRecalled = params.row.action_type === "X";
        if (!isEdited) return null;
        return (
          <Box sx={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", ...(isRecalled ? recalledRowSx : isDisabled ? disabledCellSx : {}) }}>
            <Tooltip title="This voucher was edited by the submitter" arrow>
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); onViewVoucher?.(params.row); }}
                sx={{ color: "#ed6c02", cursor: isDisabled || isRecalled ? "not-allowed" : "pointer", "&:hover": { backgroundColor: isDisabled || isRecalled ? "transparent" : "#fff3e0" }, p: "4px" }}
                disabled={isDisabled || isRecalled}
              >
                <WarningAmberOutlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    };

    const recallReasonColumn = hasRecalledVouchers ? {
      field: "recall_reason",
      headerName: "Recall Reason",
      width: 200,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        if (params.row.action_type !== "X") return null;
        const reason = params.row.reason_deleted || "This voucher has been recalled";
        return (
          <Box sx={{ width: "100%", display: "flex", alignItems: "center", height: "100%", px: 1 }}>
            <Typography variant="body2" sx={{ color: "#d32f2f", fontSize: "0.813rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={reason}>
              {reason}
            </Typography>
          </Box>
        );
      },
    } : null;

    const isStepOne       = mergedItem?.voucher_list?.some((r: any) => r.step_sequence === 1);
    const filteredColumns = VoucherExpenseTableColumns.filter(col => !(isStepOne && col.field === "approved_by"));

    return [filteredColumns[0], editColumn, ...(recallReasonColumn ? [recallReasonColumn] : []), ...filteredColumns.slice(1)];
  }, [VoucherExpenseTableColumns, mergedItem, isVoucherEdited, onViewVoucher, hasRecalledVouchers]);

  const withDisabledStyle = useCallback((columns: any[]) =>
    columns.map(col => ({
      ...col,
      renderCell: (params: any) => {
        const isDisabled = params.row.action_type === 'A';
        const isRecalled = params.row.action_type === 'X';
        const content    = col.renderCell ? col.renderCell(params) : params.value;
        return <Box sx={isRecalled ? recalledRowSx : isDisabled ? disabledCellSx : undefined} width="100%">{content}</Box>;
      },
    }))
  , []);

  // ── Early return AFTER all hooks ──────────────────────────────────────────────
  if (mergedItem === null) return null;

  const hasEligibleRows = allEligibleRowIds.length > 0;

  return (
    <Box
      sx={{
        mb: 0,
        backgroundColor: "primary.light",
        borderRadius: 2,
        p: 0.5,
        boxShadow: 1,
        outline: isConsolidationSelected ? "2px solid" : "none",
        outlineColor: isConsolidationSelected ? "primary.main" : "transparent",
        transition: "outline 0.15s ease",
      }}
    >
      <ConsolidatedInfoHeader
        item={mergedItem}
        selecedData={selecedData}
        consolidatedList={consolidatedList}
        fetchTrips={fetchTrips}
        hotelData={hotelData}
      />

      <Box
        sx={isConsolidationSelected ? {
          pointerEvents: "none",
          "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root": {
            color: "action.disabled",
          },
          "& .MuiDataGrid-row .MuiCheckbox-root": {
            color: "action.disabled",
          },
        } : {}}
      >
        {hasVouchers ? (
          <DataGridTable
            key={isConsolidationSelected ? "bulk-selected" : "normal"}
            rows={mergedItem.voucher_list}
            columns={withDisabledStyle(columnsWithEditIndicator)}
            onRowClick={onRowClick}
            checkboxSelection={hasEligibleRows}
            rowSelectionModel={isConsolidationSelected ? { type: 'include', ids: new Set(allEligibleRowIds) } : undefined}

            onRowSelectionModelChange={onSelectionChange}
            getRowId={getRowId}
            disableVirtualization={false}
            rowHeight={35}
            density="compact"
            pagination
            pageSize={25}
            headerFontSize="0.75rem"
            headerMinHeight="28px"
            isRowSelectable={(params) => {
              // Always use eligibility logic — pointerEvents:none blocks actual interaction
              const { is_hotel, action_type, voucher_expense_status } = params.row;
              if (voucher_expense_status === 'Q' || action_type === 'X') return false;
              return !is_hotel && ['S', 'Q'].includes(action_type);
            }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
            No vouchers available.
          </Typography>
        )}

        {hasSelectedVouchers && hasVouchers && !isConsolidationSelected && (
          <SelectionActionButtonTrip
            onApprove={onApprove}
            onReject={onReject}
            mergedItem={mergedItem}
          />
        )}
      </Box>
    </Box>
  );
});

export default ConsolidationItem;