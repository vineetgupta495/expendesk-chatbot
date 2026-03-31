import React, { useState } from "react";
import { Box, Stack, Button, Typography, Chip, alpha } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import CloseIcon from "@mui/icons-material/Close";
import LibraryAddCheckOutlinedIcon from "@mui/icons-material/LibraryAddCheckOutlined";
import { useTranslation } from "react-i18next";
import ApproveVoucherDialog from "../../../../components/Dialog/ApproveVoucherDialog";
import RejectVoucherDialog from "../../../../components/Dialog/RejectVoucherDialog";

interface BulkConsolidationActionBarProps {
  selectedCount: number;
  totalCount: number;
  onApproveAll: () => void;
  onRejectAll: (reason: string) => void;
  onClearAll: () => void;
  onSelectAll: () => void;
}

const BulkConsolidationActionBar: React.FC<BulkConsolidationActionBarProps> = ({
  selectedCount,
  totalCount,
  onApproveAll,
  onRejectAll,
  onClearAll,
  onSelectAll,
}) => {
  const { t } = useTranslation();
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  if (totalCount === 0) return null;

  const allSelected = selectedCount === totalCount && totalCount > 0;
  const hasSelection = selectedCount > 0;

  return (
    <Box
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        mb: 2,
        borderRadius: "14px",
        overflow: "hidden",
        background: "rgba(255,255,255,0.08)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -1px 0 rgba(0,0,0,0.04)",
        border: "1px solid rgba(255,255,255,0.22)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "1px",
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2.5, py: 1.5 }}
      >
        {/* ── Left section ── */}
        <Stack direction="row" alignItems="center" spacing={2}>
          {/* Icon + count badge */}
          <Box sx={{ position: "relative", display: "flex", alignItems: "center" }}>
            <LibraryAddCheckOutlinedIcon
              sx={{
                color: hasSelection ? "text.primary" : "text.disabled",
                fontSize: 22,
                transition: "color 0.2s",
              }}
            />
            {hasSelection && (
              <Chip
                label={selectedCount}
                size="small"
                sx={{
                  position: "absolute",
                  top: -10,
                  right: -14,
                  height: 18,
                  minWidth: 18,
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  backgroundColor: "text.primary",
                  color: "background.paper",
                  "& .MuiChip-label": { px: "5px" },
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                }}
              />
            )}
          </Box>

          {/* Status text */}
          <Box>
            <Typography
              variant="body2"
              sx={{
                color: hasSelection ? "text.primary" : "text.secondary",
                fontWeight: hasSelection ? 700 : 400,
                fontSize: "0.8rem",
                letterSpacing: "0.01em",
                lineHeight: 1.2,
                transition: "all 0.2s",
              }}
            >
              {selectedCount === 0
                ? "Select consolidations to bulk action"
                : selectedCount === 1
                ? "1 consolidation selected"
                : `${selectedCount} consolidations selected`}
            </Typography>
            {hasSelection && (
              <Typography
                variant="caption"
                sx={{ color: "text.disabled", fontSize: "0.68rem" }}
              >
                All eligible vouchers will be actioned together
              </Typography>
            )}
          </Box>

          {/* Divider */}
          <Box sx={{ width: "1px", height: 28, backgroundColor: "divider" }} />

          {/* Select All button */}
          {!allSelected && totalCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAllIcon sx={{ fontSize: "15px !important" }} />}
              onClick={onSelectAll}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "8px",
                px: 1.5,
                py: 0.5,
                backgroundColor: "rgba(0,0,0,0.03)",
                "&:hover": {
                  backgroundColor: "rgba(0,0,0,0.07)",
                  borderColor: "text.secondary",
                },
                transition: "all 0.15s",
              }}
            >
              Select All ({totalCount})
            </Button>
          )}

          {/* Clear button */}
          {hasSelection && (
            <Button
              size="small"
              startIcon={<CloseIcon sx={{ fontSize: "13px !important" }} />}
              onClick={onClearAll}
              sx={{
                textTransform: "none",
                fontWeight: 500,
                fontSize: "0.72rem",
                color: "text.disabled",
                px: 1,
                py: 0.5,
                borderRadius: "8px",
                minWidth: 0,
                "&:hover": {
                  color: "text.secondary",
                  backgroundColor: "rgba(0,0,0,0.05)",
                },
                transition: "all 0.15s",
              }}
            >
              Clear
            </Button>
          )}
        </Stack>

        {/* ── Right section: action buttons ── */}
        {hasSelection && (
          <Stack direction="row" spacing={1.25} alignItems="center">
            {/* Approve */}
            <Button
              variant="contained"
              color="success"
              size="small"
              startIcon={<CheckCircleOutlineIcon />}
              onClick={() => setApproveDialogOpen(true)}
              sx={{ textTransform: "none", fontWeight: "bold", backgroundColor: "success.dark" }}
            >
              {t("approverActionButtons.approve")}
            </Button>

            {/* Reject */}
            <Button
              variant="contained"
              color="error"
              size="small"
              startIcon={<CancelOutlinedIcon />}
              onClick={() => setRejectDialogOpen(true)}
              sx={{ textTransform: "none", fontWeight: "bold", backgroundColor: "error.dark" }}
            >
              {t("approverActionButtons.reject")}
            </Button>
          </Stack>
        )}
      </Stack>

      {/* ── Dialogs ── */}
      <ApproveVoucherDialog
        open={approveDialogOpen}
        onClose={() => setApproveDialogOpen(false)}
        onApprove={() => { onApproveAll(); setApproveDialogOpen(false); }}
        message={`Are you sure you want to approve all vouchers across ${selectedCount} consolidation${selectedCount > 1 ? "s" : ""}?`}
      />

      <RejectVoucherDialog
        open={rejectDialogOpen}
        onClose={() => setRejectDialogOpen(false)}
        onReject={onRejectAll}
        title="Bulk Reject Vouchers"
        message={`Rejecting all vouchers across ${selectedCount} consolidation${selectedCount > 1 ? "s" : ""}.`}
      />
    </Box>
  );
};

export default BulkConsolidationActionBar;