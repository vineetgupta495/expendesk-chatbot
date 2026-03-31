import React from "react";
import { Box, Typography, Card, CardContent } from "@mui/material";
import InvoiceField from "../InvoiceField";
import InlineApproveReject from "../../utis/approve_reject_utils/InlineApproveReject";
import { useTranslation } from "react-i18next";

interface ExpenseApprovalSectionProps {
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
  onApproveSuccess?: (payload: any) => void;
  selectedIndex?: number;
  setSelectedIndex?: (index: number) => void;
  voucherList?: any[];
  from_consolidation?: boolean;
  index: number;
  isApproved?: boolean;
  markAsApproved: (index: number) => void;
  fetchEligibility?: () => void;
  comparisonResult?: any;
}

const ExpenseApprovalSection: React.FC<ExpenseApprovalSectionProps> = ({
  selectedRow,
  consolidatedList,
  selecedData,
  is_report,
  matchedVoucherList,
  fromNonTrip,
  category,
  fetchTrips,
  fetchInvoiceGroups,
  setOpenVoucherModal,
  onRejectSubmit,
  onApproveSuccess,
  selectedIndex,
  setSelectedIndex,
  voucherList,
  from_consolidation,
  index,
  isApproved,
  markAsApproved,
  fetchEligibility,
  comparisonResult,
}) => {
  const { t } = useTranslation();
  const matchedVoucher = consolidatedList
    ?.flatMap((c: any) => c.voucher_list || [])
    ?.find((v: any) => v.voucher_id === selectedRow.voucher_id);

  return (
    <Box mt={2}>
      {!is_report && (
        <Typography
          variant="subtitle2"
          fontWeight={600}
          color="primary"
          gutterBottom
        >
          {/* Expense Approval */}
          {t("invoiceDetailSection.expenseApproval")}
        </Typography>
      )}
      {!is_report && (
        <Card
          elevation={1}
          sx={{
            px: 2,
            py: 1.5,
            borderRadius: 2,
            background: "#f9f9f9",
            border: "2px dashed #999",
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <InvoiceField
              label={"invoiceField.previouslyApprovedBy"}
              value={matchedVoucher?.approved_by}
              valueColor="success.main"
            />

            <InlineApproveReject
              defaultAmount={
                selectedRow.approved_amount ?? selectedRow.claimed_amount
              }
              selecedData={selecedData}
              comparisonResult={comparisonResult}
              matchedVoucherList={matchedVoucherList}
              fromNonTrip={fromNonTrip}
              selectedRow={selectedRow}
              consolidatedList={consolidatedList}
              onApprove={(payload) => console.log("Approved:", payload)}
              onRejectSubmit={onRejectSubmit}
              setOpenVoucherModal={setOpenVoucherModal}
              fetchTrips={fetchTrips}
              category={category}
              fetchInvoiceGroups={fetchInvoiceGroups}
              from_consolidation={from_consolidation}
              onApproveSuccess={onApproveSuccess}
              setSelectedIndex={setSelectedIndex}
              selectedIndex={selectedIndex}
              voucherList={voucherList}
              index={index}
              isApproved={isApproved}
              markAsApproved={markAsApproved}
              fetchEligibility={fetchEligibility}
            />
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ExpenseApprovalSection;
