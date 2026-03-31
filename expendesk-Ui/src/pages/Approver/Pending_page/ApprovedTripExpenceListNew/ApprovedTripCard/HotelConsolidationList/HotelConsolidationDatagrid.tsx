import React, { useMemo, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import {
  GridColDef,
  GridRowId,
  GridRowSelectionModel,
  GridCallbackDetails,
} from "@mui/x-data-grid";
import { SxProps, Theme } from "@mui/material/styles";
import { Box, Tooltip, IconButton, Typography } from "@mui/material";
import DataGridTable from "../../../../../../components/DataGridaTable/DataGridTable";
import { formatDate } from "../../../../../../components/formatDate";
import NewReleasesSharpIcon from "@mui/icons-material/NewReleasesSharp";
import ExplanationDialog from "../../ConsolidatedInfoHeader/ExplanationDialog";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";

export interface ConsolidationRow {
  consolidation_id: number;
  consolidation_date: string;
  expense_type: string;
  claimed_amount?: number;
  approved_amount?: number;
  rejected_amount?: number;
  eligibility_type_id?: number;
  eligibility_amount?: number;
  next_approver?: string;
  current_amount?: number;
  amount?: number;
  remarks?: string;
  voucher_list?: {
    action_type: string;
    next_approver?: string;
    approver_step_sequence?: number;
    voucher_id?: number;
    reason_deleted?: string;
  }[];
  different?: boolean;
  [key: string]: any;
}

export interface HotelConsolidationDatagridProps {
  rows: ConsolidationRow[];
  selectedIdsMap?: Record<string, number[]>;
  onRowClick?: (params: any) => void;
  onSelectionChange?: (
    rowSelectionModel: GridRowSelectionModel,
    details: GridCallbackDetails
  ) => void;
  getRowId?: (row: ConsolidationRow) => GridRowId;
  checkboxSelection?: boolean;
  isRowSelectable?: (row: ConsolidationRow) => boolean;
  sx?: SxProps<Theme>;
  rowHeight?: number;
  disableVirtualization?: boolean;
  density?: "compact" | "standard" | "comfortable";
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  getRowClassName?: (params: any) => string;
  differentVoucherMap?: any
}

const HotelConsolidationDatagrid: React.FC<HotelConsolidationDatagridProps> = ({
  rows,
  onRowClick,
  onSelectionChange,
  getRowId,
  isRowSelectable,
  sx,
  disableVirtualization,
  density,
  pagination,
  pageSize,
  pageSizeOptions,
  getRowClassName,
  differentVoucherMap
}) => {
  const { t } = useTranslation();
  console.log("Rendering HotelConsolidationDatagrid with rows:", rows);
  // ✅ Check if any row has action_type "X" (recalled)
  const hasRecalledVouchers = useMemo(() => {
    return rows.some((row) =>
      row.voucher_list?.some((v: any) => v.action_type === "X")
    );
  }, [rows]);

  // Helper function to get status display text
  const getStatusDisplay = (actionType: string) => {
    switch (actionType) {
      case 'S':
        return 'Submitted';
      case 'A':
        return 'Approved';
      case 'R':
        return 'Rejected';
      case 'Q':
        return 'Queried';
      case 'X':
        return 'Recalled';
      case 'B':
        return 'Sent Back';
      case 'C':
        return 'Replied';
      default:
        return 'Unknown';
    }
  };

  const baseColumns: GridColDef[] = [
    {
      field: "consolidation_date",
      headerName: t('Approver.hotelConsolidation.Date'),
      width: 120,
      renderCell: (params) => (
        <div style={{ fontSize: "0.75rem", lineHeight: 1.2 }}>
          {formatDate(params.row.consolidation_date)}
        </div>
      ),
    },
    {
      field: "expense_type",
      headerName: t('Approver.hotelConsolidation.ExpenseType'),
      width: 130,
      renderCell: (params) => (
        <div style={{ fontSize: "0.75rem", lineHeight: 1.2 }}>
          {params.value}
        </div>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => {
        const currentVoucherId = params.row.voucher_list?.[0]?.voucher_id;

        if (!currentVoucherId) return null;

        // Find the first occurrence of action_type for this voucher_id across all rows
        let action_type = null;

        for (const row of rows) {
          const voucher = row.voucher_list?.find(
            (v: any) => v.voucher_id === currentVoucherId
          );

          if (voucher?.action_type) {
            action_type = voucher.action_type;
            break; // Found the first one, stop searching
          }
        }

        if (!action_type) return null;

        const statusText = getStatusDisplay(action_type);
        const isRecalled = action_type === 'X';

        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div
              style={{
                fontSize: "0.75rem",
                lineHeight: 1.2,
                fontWeight: 600,
                color: isRecalled ? "#d32f2f" : "inherit",
              }}
            >
              {statusText}
            </div>
          </Box>
        );
      },
    },
    {
      field: "eligibility_amount",
      headerName: t('Approver.hotelConsolidation.Eligibility'),
      width: 140,
      headerAlign: "right",
      align: "right",
      renderCell: (params) => {
        const value = params.value;
        const num = Number(value);

        return (
          <div style={{ fontSize: "0.75rem", lineHeight: 1.2, textAlign: "right" }}>
            {value == null || isNaN(num) || num === -1
              ? "NA"
              : num.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },
    {
      field: "claimed_amount",
      headerName: t('Approver.table.headers.totalClaimed'),
      width: 120,
      headerAlign: "right",
      align: "right",
      renderCell: (params) => {
        const claimedRaw = params.value ?? 0;
        const eligibilityRaw = params.row.eligibility_amount ?? 0;

        const claimed = Number(claimedRaw);
        const eligibility = Number(eligibilityRaw);

        const isOver = claimed > eligibility;

        return (
          <div
            style={{
              fontSize: "0.75rem",
              lineHeight: 1.2,
              color: isOver ? "#d32f2f" : "inherit",
              textAlign: "right",
            }}
          >
            {isNaN(claimed)
              ? "0.00"
              : claimed.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },

    },
    {
      field: "current_amount",
      headerName: t('Approver.table.headers.claimedForThisBill'),
      width: 170,
      headerAlign: "right",
      align: "right",
      renderCell: (params) => {
        const claimedRaw = params.value ?? 0;
        const eligibilityRaw = params.row.eligibility_amount ?? 0;

        const claimed = Number(claimedRaw);
        const eligibility = Number(eligibilityRaw);

        const isOver = claimed > eligibility;

        return (
          <div
            style={{
              fontSize: "0.75rem",
              lineHeight: 1.2,
              color: isOver ? "#d32f2f" : "inherit",
              textAlign: "right", // optional for numeric alignment
            }}
          >
            {isNaN(claimed)
              ? "0.00"
              : claimed.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },

    },
    {
      field: "approved_amount",
      headerName: t('Approver.table.headers.approved'),
      width: 80,
      headerAlign: "right",
      align: "right",
      renderCell: (params) => {
        const rawValue = params.value ?? 0; // fallback to 0 if null/undefined
        const numValue = Number(rawValue);

        return (
          <div style={{ fontSize: "0.75rem", lineHeight: 1.2, textAlign: "right" }}>
            {isNaN(numValue)
              ? "-"
              : numValue.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },

    },
    {
      field: "rejected_amount",
      headerName: t('Approver.table.headers.rejected'),
      width: 80,
      headerAlign: "right",
      align: "right",
      renderCell: (params) => {
        const rawValue = params.value ?? 0; // fallback to 0 if null/undefined
        const numValue = Number(rawValue);

        return (
          <div style={{ fontSize: "0.75rem", lineHeight: 1.2, textAlign: "right" }}>
            {isNaN(numValue)
              ? "-"
              : numValue.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },
    {
      field: "next_approver",
      headerName: t('Approver.table.headers.waitingFor'),
      width: 200,
      renderCell: (params) => {
        const currentVoucherId = params.row.voucher_list?.[0]?.voucher_id;

        let next_approver = null;
        let approver_step_sequence = null;

        if (currentVoucherId) {
          const currentVoucherWithApprover = params.row.voucher_list?.find(
            (v: any) => v.next_approver
          );

          if (currentVoucherWithApprover?.next_approver) {
            next_approver = currentVoucherWithApprover.next_approver;
            approver_step_sequence = currentVoucherWithApprover.approver_step_sequence;
          } else {
            for (const row of rows) {
              const voucherWithApprover = row.voucher_list?.find(
                (v: any) => v.voucher_id === currentVoucherId && v.next_approver
              );

              if (voucherWithApprover?.next_approver) {
                next_approver = voucherWithApprover.next_approver;
                approver_step_sequence = voucherWithApprover.approver_step_sequence;
                break;
              }
            }
          }
        }

        let displayText = " - ";
        if (next_approver) {
          displayText = `${next_approver} (Level - ${approver_step_sequence || "-"})`;
        }

        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 600 }}>
              {displayText}
            </div>
          </Box>
        );
      },
    },
    // ✅ Conditionally add recall_reason column
    ...(hasRecalledVouchers ? [{
      field: "recall_reason",
      headerName: "Recall Reason",
      width: 200,
      renderCell: (params: any) => {
        const currentVoucherId = params.row.voucher_list?.[0]?.voucher_id;

        if (!currentVoucherId) return null;

        // Find reason_deleted from voucher_list
        let reason_deleted = null;

        // Check current row first
        const voucherWithReason = params.row.voucher_list?.find(
          (v: any) => v.reason_deleted
        );

        if (voucherWithReason?.reason_deleted) {
          reason_deleted = voucherWithReason.reason_deleted;
        } else {
          // Search in all rows for matching voucher_id
          for (const row of rows) {
            const voucher = row.voucher_list?.find(
              (v: any) => v.voucher_id === currentVoucherId && v.reason_deleted
            );

            if (voucher?.reason_deleted) {
              reason_deleted = voucher.reason_deleted;
              break;
            }
          }
        }

        if (!reason_deleted) return null;

        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <Tooltip title={reason_deleted} arrow>
              <div
                style={{
                  fontSize: "0.75rem",
                  lineHeight: 1.2,
                  fontWeight: 600,
                  color: "#d32f2f",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {reason_deleted}
              </div>
            </Tooltip>
          </Box>
        );
      },
    }] : []),
    {
      field: "actions",
      headerName: t('Approver.table.headers.explanation'),
      width: 100,
      renderCell: (params) => {
        const item = params.row;
        const isDisabled = (params as any).isDisabled;
        const [openReasonDialog, setOpenReasonDialog] = React.useState(false);

        if (!item.remarks || item.remarks === "") {
          return null;
        }

        return (
          <>
            <Box display="flex" alignItems="center" gap={1}>
              <Tooltip title={t('Approver.table.tooltip.explanation')} arrow>
                <IconButton
                  size="small"
                  onClick={() => setOpenReasonDialog(true)}
                  sx={{ color: "warning.main" }}
                  disabled={isDisabled}
                >
                  <NewReleasesSharpIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            <ExplanationDialog
              open={openReasonDialog}
              onClose={() => setOpenReasonDialog(false)}
              remarks={item.remarks}
            />
          </>
        );
      },
    },
  ];

  const disabledCellSx = {
    color: "gray",
    backgroundColor: "#f5f5f5",
    pointerEvents: "none",
  };

  const consolidationColumns: GridColDef[] = useMemo(() => {
    const hasEligibilityType3 = rows.some((r) => r.eligibility_type_id === 3);

    if (hasEligibilityType3) {
      return baseColumns.filter(
        (col) => col.field !== "expense_type" && col.field !== "eligibility_amount"
      );
    }

    return baseColumns;
  }, [rows, baseColumns, hasRecalledVouchers]);

  // Helper function to check if a row is recalled
  const isRowRecalled = (currentRow: any, allRows: any[]) => {
    const currentVoucherId = currentRow.voucher_list?.[0]?.voucher_id;

    if (!currentVoucherId) return false;

    // Check if ANY row with the same voucher_id has action_type === "X"
    return allRows.some((row) =>
      row.voucher_list?.some(
        (v: any) => v.voucher_id === currentVoucherId && v.action_type === "X"
      )
    );
  };

  // Helper function to check if a row should be disabled
  const isRowDisabled = (currentRow: any, allRows: any[]) => {
    const currentVoucherId = currentRow.voucher_list?.[0]?.voucher_id;

    if (!currentVoucherId) return false;

    // Check if ANY row with the same voucher_id has action_type === "A" or "X"
    return allRows.some((row) =>
      row.voucher_list?.some(
        (v: any) => v.voucher_id === currentVoucherId && (v.action_type === "A" || v.action_type === "X")
      )
    );
  };

  function withDisabledStyle(columns: GridColDef[]) {
    return columns.map((col) => {
      const originalRenderCell = col.renderCell;
      const isStatusColumn = col.field === 'status';

      return {
        ...col,
        renderCell: (params: any) => {
          const isDisabled = isRowDisabled(params.row, rows);

          if (originalRenderCell) {
            return originalRenderCell({ ...params, isDisabled });
          }

          const content = params.value;

          // Don't apply gray styling to status column
          if (isStatusColumn) {
            return (
              <Box width="100%">
                {content}
              </Box>
            );
          }

          return (
            <Box sx={isDisabled ? disabledCellSx : undefined} width="100%">
              {content}
            </Box>
          );
        },
      };
    });
  }

  // Enhanced getRowClassName to add red background for recalled rows
  const enhancedGetRowClassName = useCallback((params: any) => {
    let className = getRowClassName ? getRowClassName(params) : '';

    // Check if this row is recalled
    if (isRowRecalled(params.row, rows)) {
      className += ' recalled-row';
    }

    return className;
  }, [getRowClassName, rows]);

  return (
    <>
      <style>
        {`
          .recalled-row {
            background-color: #ffebee !important;
          }
          .recalled-row:hover {
            background-color: #ffcdd2 !important;
          }
          .recalled-row.Mui-selected {
            background-color: #ef9a9a !important;
          }
          .recalled-row.Mui-selected:hover {
            background-color: #e57373 !important;
          }
        `}
      </style>
      <DataGridTable
        rows={rows}
        columns={withDisabledStyle(consolidationColumns)}
        getRowId={getRowId || ((row: ConsolidationRow) => row.consolidation_id)}
        isRowSelectable={isRowSelectable}
        onRowSelectionModelChange={onSelectionChange}
        onRowClick={onRowClick}
        rowHeight={35}
        disableVirtualization={disableVirtualization}
        density={density}
        pagination={pagination}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        sx={sx}
        headerFontSize="0.75rem"
        headerMinHeight="28px"
        getRowClassName={enhancedGetRowClassName}
      />
    </>
  );
};

export default HotelConsolidationDatagrid;