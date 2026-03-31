import React from "react";
import {
  Typography,
  Card,
  CardContent,
  Stack,
  Avatar,
  Chip,
  Grid,
} from "@mui/material";
import { Paid } from "@mui/icons-material";
import InvoiceField from "../InvoiceField";
import { useTranslation } from "react-i18next";
import { InfoOutlined } from "@mui/icons-material";
import { Tooltip } from "@mui/material";
interface ServiceBreakageCardProps {
  item: any;
  index: number;
  selectedRow: any;
  consolidatedList: any[];
  selecedData: any;
  is_report: boolean;
  matchedVoucherList?: any[];
  fromNonTrip?: boolean;
  category?: string;
  fetchTrips?: () => void;
  fetchInvoiceGroups?: () => void;
  setOpenVoucherModal?: (val: boolean) => void;
  onRejectSubmit: (reason: string) => void;
  setConsolidatedList?: (list: any[]) => void;
  fieldComparison?: Record<string, boolean>; 
  originalData?: any;                        
}

const ServiceBreakageCard: React.FC<ServiceBreakageCardProps> = ({
  item,
  index,
  consolidatedList,
  fieldComparison = {},
  originalData,
}) => {
  const { t } = useTranslation();

  const consolidatedArray = Array.isArray(consolidatedList) 
    ? consolidatedList 
    : Object.values(consolidatedList || {});

  const matchedVoucher = consolidatedArray
    ?.flatMap((c: any) => c.voucher_list || [])
    ?.find(
      (v: any) =>
        v.hotel_voucher_detail_id === item.voucher_detail_id ||
        v.food_voucher_detail_id === item.voucher_detail_id
    );


  const originalItem = originalData?.service_breakage?.find(
    (sb: any) => sb.voucher_detail_id === item.original_voucher_detail_id
  );

  const getFieldChange = (fieldKey: string) => ({
    changed: Boolean(fieldComparison?.[fieldKey]),
    originalValue: originalItem?.[fieldKey] ?? null,
  });

  return (
    <Card
      key={index}
      elevation={1}
      sx={{
        px: 2,
        py: 1.5,
        borderRadius: 2,
        background: "#f2f6ff",
      }}
    >
      <CardContent sx={{ p: 0 }}>
        {/* Amount Section */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={0.5}
        >
          <Typography variant="body2" fontWeight={600}>
            {item.bill_type?.toUpperCase() || "—"}
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar
              sx={{
                width: 20,
                height: 20,
                bgcolor: "#f5f5f5",
                color: "text.disabled",
                fontSize: 14,
              }}
            >
              <Paid fontSize="small" />
            </Avatar>
            <Typography variant="caption" color="text.secondary">
              {t("common.ClaimedAmount")}:
            </Typography>
            <Chip
              label={`${item.claimed_amount ?? 0}`}
              size="small"
              color="primary"
              variant="outlined"
              sx={{
                fontWeight: fieldComparison?.["amount"] ? 600 : 400,
                borderColor: fieldComparison?.["amount"]
                  ? "#ff9800"
                  : "primary.main",
                color: fieldComparison?.["amount"]
                  ? "#ff9800"
                  : "primary.main",
              }}
            />
            {fieldComparison?.["amount"] && (
              <Tooltip
                title={`Original Amount: ${getFieldChange("amount").originalValue ?? "—"
                  }`}
                arrow
                placement="top"
              >
                <InfoOutlined
                  fontSize="small"
                  sx={{
                    color: "#ff9800",
                    cursor: "pointer",
                    ml: 0.5,
                  }}
                />
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {/* Description */}
        <Typography
          variant="caption"
          color={fieldComparison?.["description"] ? "warning.main" : "text.secondary"}
          sx={{
            fontStyle: "italic",
            mb: 0.5,
            fontWeight: fieldComparison?.["description"] ? 600 : 400,
          }}
        >
          {item.description || "—"}
        </Typography>

        {/* Invoice Details */}
        <Grid container spacing={0.5}>
          <InvoiceField
            label={t("common.date")}
            value={item.item_date}
            {...getFieldChange("item_date")}
          />

          <InvoiceField
            label={t("invoiceField.cgst")}
            value={item.cgst_amount}
            {...getFieldChange("cgst_amount")}
          />

          <InvoiceField
            label={t("invoiceField.sgst")}
            value={item.sgst_amount}
            {...getFieldChange("sgst_amount")}
          />

          <InvoiceField
            label={t("invoiceField.previouslyApprovedAmount")}
            value={item.approved_amount}
            valueColor="success.main"
            changed={false}
          />

          <InvoiceField
            label={t("invoiceField.previouslyApprovedBy")}
            value={matchedVoucher?.approved_by || "—"}
            valueColor="success.main"
            changed={false}
          />
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ServiceBreakageCard;
