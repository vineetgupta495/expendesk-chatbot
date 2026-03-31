import React from "react";
import { Box, Checkbox, Tooltip } from "@mui/material";
import { formatDate } from "../../../../../../components/formatDate";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import CustomTooltip from "../../../../../../components/ToolTip/ToolTip";
import { VoucherExtractedData } from "../../../../../../intefaces/InvoiceTypeInterface";
import { useTranslation } from "react-i18next";
import i18n from "../../../../../../i18n";
import { formatAmount } from "../../../../../../components/utis/numberFormate";

export interface VoucherHeaderDto {
  voucher_id: number;
  merchant_name?: string;
  claimed_amount: number;
  total_amount?: number;
  invoice_no?: string;
  check_in_date?: string;
  check_out_date?: string;
  [key: string]: any;
}

interface HotelHeaderProps {
  details: VoucherExtractedData;
  onViewClick?: (voucherId: number) => void;
  onApprove?: (voucherId: number, approvalAmount: string, approvalNote?: string) => void;
  onReject?: (approvalAmount: string, rejectionReason?: string) => void;
  onQuery?: (approvalAmount: string, queryMessage?: string) => void;
  taskId: number;
  tripDto?: any;
  onRevertQuery?: () => void;
  onQuerySend?: (queryMessage: string) => void;
  approvedBy: string;
  consolidation_list: any[] | any;
  differentVoucherMap?: Record<string, boolean>;
  // ── NEW ──
  selectable?: boolean;
  checked?: boolean;
  onCheckChange?: (checked: boolean) => void;
}

const HotelHeader: React.FC<HotelHeaderProps> = ({
  details,
  onViewClick,
  approvedBy,
  consolidation_list,
  differentVoucherMap,
  // ── NEW ──
  selectable,
  checked,
  onCheckChange,
}) => {
  const { t } = useTranslation();
  console.log("HotelHeader details", consolidation_list);
  type ExpenseStatus = "Q" | "B" | "C" | "A";

  const statusConfig: Record<ExpenseStatus, { label: string; color: string }> = {
    Q: { label: t("Approver.hotelConsolidation.Queried"),  color: "warning.main" },
    B: { label: t("Approver.hotelConsolidation.SentBack"), color: "error.main"   },
    C: { label: t("Approver.hotelConsolidation.Replied"),  color: "info.main"    },
    A: { label: t("Approver.hotelConsolidation.Approved"), color: "success.main" },
  };

  const voucherList = Array.isArray(consolidation_list)
    ? consolidation_list?.[0]?.voucher_list ?? []
    : consolidation_list?.voucher_list ?? [];

  const actionTypes = voucherList.map((v: any) => v?.action_type);

  const actionType =
    actionTypes.length > 0 && actionTypes.every((type: string) => type === actionTypes[0])
      ? actionTypes[0]
      : undefined;

  const status =
    actionType && ["Q", "B", "C", "A"].includes(actionType)
      ? (actionType as ExpenseStatus)
      : undefined;

  const config = status ? statusConfig[status] : undefined;
  const isDisabled = consolidation_list[0].voucher_list?.every(
    (item: any) => item.action_type != "S"
  );
  const isDifferent = differentVoucherMap?.[details.voucher_id] === true;

  return (
    <Box
      sx={{
        mb: 0.5,
        px: 1,
        py: 0.5,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "grey.50",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: 2,
      }}
    >
      {/* ── Checkbox ── */}
      {selectable && (
        <Tooltip title={checked ? "Deselect" : "Select for bulk action"}>
          <Checkbox
            checked={!!checked}
            onChange={(e) => onCheckChange?.(e.target.checked)}
            onClick={(e) => e.stopPropagation()}
            size="small"
            sx={{ p: "2px", color: "primary.main", "&.Mui-checked": { color: "primary.main" } }}
          />
        </Tooltip>
      )}

      {config && (
        <Box component="span" sx={{ fontSize: "0.80rem" }}>
          {t("Approver.hotelConsolidation.Status")}:&nbsp;
          <Box component="span" sx={{ fontWeight: "bold", color: config.color, fontSize: "0.80rem" }}>
            {config.label}
          </Box>
        </Box>
      )}

      {details.from_date && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.TripStart")} :&nbsp;{details.from_date}
        </Box>
      )}

      {details.to_date && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.TripEnd")} :&nbsp;{details.to_date}
        </Box>
      )}

      {details.merchant_name && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.Merchant")}:&nbsp;{details.merchant_name}
        </Box>
      )}

      {details.claimed_amount !== undefined && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.ClaimedAmount")}:&nbsp;{formatAmount(details.claimed_amount)}
        </Box>
      )}

      {details.total_amount !== undefined && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.BillAmount")}:&nbsp;{formatAmount(details.total_amount)}
        </Box>
      )}

      {details.invoice_no && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.Invoice")}:&nbsp;{details.invoice_no}
        </Box>
      )}

      {details.check_in_date && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.Checkin")}:&nbsp;{formatDate(details.check_in_date)}
        </Box>
      )}

      {details.check_out_date && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.Checkout")}:&nbsp;{formatDate(details.check_out_date)}
        </Box>
      )}

      {approvedBy && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.ApprovedBy")}:&nbsp;
          {approvedBy === "-" ? "N/A" : approvedBy}
        </Box>
      )}

      {details?.approved_amount != null && Number(details.approved_amount) !== 0 && (
        <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
          {t("Approver.hotelConsolidation.ApprovedAmount")}:&nbsp;{formatAmount(details.approved_amount)}
        </Box>
      )}

      {consolidation_list?.[0]?.eligibility_type_id === 3 &&
        consolidation_list?.[0]?.eligibility_amount != null &&
        Number(consolidation_list[0]?.eligibility_amount) !== 0 && (
          <Box component="span" sx={{ fontSize: "0.80rem" }} dir={i18n.dir()}>
            {t("Approver.hotelConsolidation.Eligibility")}:&nbsp;
            {formatAmount(consolidation_list[0]?.eligibility_amount)}
          </Box>
        )}

      {/* 👁️ View Details Icon */}
      <Box sx={{ display: "flex", alignItems: "center", ml: 1 }}>
        <CustomTooltip
          title={
            <div>
              <strong>{t("Approver.hotelConsolidation.ViewDetails")}</strong>
              <br />
              {t("Approver.hotelConsolidation.tooltip")}
            </div>
          }
          placement="top"
        >
          <Box component="span">
            <RemoveRedEyeIcon
              color={isDifferent ? "error" : isDisabled ? "disabled" : "primary"}
              onClick={() => !isDisabled && onViewClick?.(details.voucher_id)}
              sx={{
                cursor: isDisabled ? "not-allowed" : "pointer",
                transition: "color 0.2s ease",
              }}
            />
          </Box>
        </CustomTooltip>
      </Box>
    </Box>
  );
};

export default HotelHeader;