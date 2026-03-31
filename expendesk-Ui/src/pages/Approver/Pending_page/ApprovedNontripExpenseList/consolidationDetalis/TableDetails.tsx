import React, { useCallback, useMemo } from 'react';
import { Box, Tooltip, Typography, IconButton } from '@mui/material';

import SelectionActionButtonNonTrip from '../SelectionActionButtonNonTrip';
import DataGridTable from '../../../../../components/DataGridaTable/DataGridTable';
import { GridRowSelectionModel } from '@mui/x-data-grid';
import { buildDifferentVoucherMap } from '../../../../../components/utis/buildDifferentVoucherMap';
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

interface VoucherDetailsProps {
  filteredRows: any[];
  columns: any[];
  handleSelectionChange: (selectionModel: any) => void;
  selectedIds: any[];
  handleApprove: () => void;
  handleReject: () => void;
  invoiceGroups?: any;
  handleViewVoucher?: any;
  isBulkSelected?: boolean;
}

const DetailsVoucher: React.FC<VoucherDetailsProps> = ({
  filteredRows,
  columns,
  handleSelectionChange,
  selectedIds,
  handleApprove,
  handleReject,
  invoiceGroups,
  handleViewVoucher,
  isBulkSelected = false,
}) => {

  const disabledCellSx = {
    color: 'gray',
    backgroundColor: '#f5f5f5',
    pointerEvents: 'none',
  };

  const recalledRowSx = {
    color: '#d32f2f',
    backgroundColor: '#ffebee',
    pointerEvents: 'none',
  };

  const differentVoucherMap = useMemo(
    () => buildDifferentVoucherMap(invoiceGroups, false),
    [invoiceGroups]
  );

  const hasRecalledVouchers = useMemo(() => {
    return filteredRows?.some((voucher: any) => voucher.action_type === "X") ?? false;
  }, [filteredRows]);

  const isVoucherEdited = useCallback(
    (voucherId: number) => {
      const consolidationId = invoiceGroups?.consolidation_id;
      return differentVoucherMap?.[consolidationId]?.includes(voucherId);
    },
    [invoiceGroups?.consolidation_id, differentVoucherMap]
  );

  const isStepOne = useMemo(() => {
    return filteredRows?.some((row: any) => row.step_sequence === 1);
  }, [filteredRows]);

  // When the whole card is bulk-selected, treat all selectable rows as checked
  const effectiveSelectedIds = useMemo((): GridRowSelectionModel => {
    const selectableIds = filteredRows
      .filter((row) => row.action_type !== 'A' && row.action_type !== 'X')
      .map((row) => row.voucher_id);

    if (isBulkSelected) {
      return { type: "include", ids: new Set(selectableIds) };
    }
    return { type: "include", ids: new Set(selectedIds) };
  }, [isBulkSelected, filteredRows, selectedIds]);

  const columnsWithEditIndicator = useMemo(() => {
    const editColumn = {
      field: "edit_indicator",
      headerName: "",
      width: 60,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        const isEdited =
          params.row?.different === true ||
          isVoucherEdited(params.row.voucher_id);

        const isDisabled = params.row.action_type === "A";
        const isRecalled = params.row.action_type === "X";

        if (!isEdited) return null;

        return (
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              ...(isDisabled || isRecalled ? (isRecalled ? recalledRowSx : disabledCellSx) : {}),
            }}
          >
            <Tooltip title="This voucher was edited by the submitter" arrow>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewVoucher?.(params.row);
                }}
                sx={{
                  color: "#ed6c02",
                  cursor: isDisabled || isRecalled ? "not-allowed" : "pointer",
                  "&:hover": {
                    backgroundColor: isDisabled || isRecalled ? "transparent" : "#fff3e0",
                  },
                  p: "4px",
                }}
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
        const isRecalled = params.row.action_type === "X";
        if (!isRecalled) return null;
        const recallReason = params.row.reason_deleted || "This voucher has been recalled";
        return (
          <Box sx={{ width: "100%", display: "flex", alignItems: "center", height: "100%", px: 1 }}>
            <Typography
              variant="body2"
              sx={{
                color: "#d32f2f",
                fontSize: "0.813rem",
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={recallReason}
            >
              {recallReason}
            </Typography>
          </Box>
        );
      },
    } : null;

    const filteredColumns = columns.filter((col) => {
      if (!isStepOne) return true;
      return !["approved_by"].includes(col.field);
    });

    return [
      filteredColumns[0],
      editColumn,
      ...(recallReasonColumn ? [recallReasonColumn] : []),
      ...filteredColumns.slice(1),
    ];
  }, [columns, isVoucherEdited, handleViewVoucher, isStepOne, hasRecalledVouchers]);

  function withDisabledStyle(columns: any[]) {
    return columns.map((col) => ({
      ...col,
      renderCell: (params: any) => {
        const isDisabled =
          params.row.action_type !== 'S' &&
          params.row.action_type !== 'Q' &&
          params.row.action_type !== 'B' &&
          params.row.action_type !== 'C';
        const isRecalled = params.row.action_type === 'X';
        const content = col.renderCell ? col.renderCell(params) : params.value;

        return (
          <Box
            sx={isRecalled ? recalledRowSx : isDisabled ? disabledCellSx : undefined}
            width="100%"
          >
            {content}
          </Box>
        );
      },
    }));
  }

  const hasSelectableRows = useMemo(() => {
    return filteredRows.some(
      (row) => row.action_type !== 'A' && row.action_type !== 'X'
    );
  }, [filteredRows]);

  const SelectedActionBar = () => {
    // Hide the per-card action bar when the card is bulk-selected
    if (isBulkSelected || selectedIds.length === 0) return null;
    return (
      <SelectionActionButtonNonTrip
        selectedIds={selectedIds}
        filteredRows={filteredRows}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    );
  };

  return (
    <Box sx={{ opacity: isBulkSelected ? 0.75 : 1, transition: "opacity 0.2s" }}>
      <DataGridTable
        rows={filteredRows}
        columns={withDisabledStyle(columnsWithEditIndicator)}
        checkboxSelection
        // When bulk-selected: force all selectable rows checked and block interaction
        rowSelectionModel={effectiveSelectedIds}
        onRowSelectionModelChange={isBulkSelected ? undefined : handleSelectionChange}
        getRowId={(row) => row.voucher_id}
        disableRowSelectionOnClick
        rowHeight={35}
        isRowSelectable={(params) =>
          // Disable individual row selection while card is bulk-selected
          !isBulkSelected &&
          params.row.action_type !== 'A' &&
          params.row.action_type !== 'X'
        }
        isHeaderCheckboxDisabled={isBulkSelected || !hasSelectableRows}
      />
      <SelectedActionBar />
    </Box>
  );
};

export default DetailsVoucher;