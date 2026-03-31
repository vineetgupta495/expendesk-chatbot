import React, { useState } from "react";
import { Button, CircularProgress } from "@mui/material";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { transformVoucherData } from "../../../utis/transformVoucherResubmit";
import { VoucherSaveService } from "../service/VoucherSaveService";
import { QueryItem } from "../../../../pages/Dashboard/components/QueryViewer";
import { useTranslation } from "react-i18next";
import { authService } from "../../../../services/api";
import { PostTripSummary } from "../../../../server/api/postTripSummary";
import { PostVoucherSummary } from "../../../../server/api/postVoucherSummary";

interface ResubmitInvoiceProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert?: (type: "success" | "error", message: string) => void;
  onEligibilityCheckResponse?: (response: any) => void;
  answer?: string;
  queries?: QueryItem[];
  onSuccess?: () => void;
  sendBackClaimed?: any;
}

const ReSubmitButton: React.FC<ResubmitInvoiceProps> = ({
  currentData,
  onAlert,
  onEligibilityCheckResponse,
  answer,
  queries,
  onSuccess,
  sendBackClaimed,
}) => {
  console.log("ResubmitButton rendered with currentData:", currentData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();
  // Default alert handler if none provided
  const defaultAlertHandler = (type: "success" | "error", message: string) => {
    console.log(`${type.toUpperCase()}: ${message}`);
  };

  const [filters, setFilters] = useState<{
    from_date: string;
    to_date: string;
  }>(() => {
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    const formatDate = (date: Date) => date.toISOString().split("T")[0];
    return {
      from_date: formatDate(oneMonthAgo),
      to_date: formatDate(today),
    };
  });

  // const parseLocalDate = (dateStr: string) => {
  //   if (!dateStr) return null;
  //   const [year, month, day] = dateStr.split('-').map(Number);
  //   return new Date(year, month - 1, day);
  // };

  // const formatDateToYMD = (date: Date): string => {
  //   return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
  // };
  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      const updatedData = currentData.map((voucher) => ({
        ...voucher,
        claimed_amount: sendBackClaimed,
      }));

      // Transform the voucher data
      const transformedData = transformVoucherData(updatedData);

      let lastUnanswered: QueryItem | undefined = undefined;
      if (Array.isArray(queries)) {
        lastUnanswered = [...queries]
          .reverse()
          .find((q) => !q.query_response?.trim());
      }

      const queryId = lastUnanswered?.query_id;
      const queryTaskStatus = lastUnanswered?.task_status;
      const taskId = currentData[0]?.task_id;

      if (typeof queryId === "number") {
        transformedData.query_id = queryId;
      }
      if (typeof queryTaskStatus === "string") {
        transformedData.task_status = queryTaskStatus;
      }
      if (typeof taskId === "number") {
        transformedData.task_id = taskId;
      }

      const claimedAmountChanged =
        updatedData[0]?.claimed_amount !== currentData[0]?.old_claimed_amount;

      if (!answer?.trim() && claimedAmountChanged) {
        transformedData.query_response = "Claimed Amount Changed";
      } else if (typeof answer === "string") {
        transformedData.query_response = answer;
      }

      const voucherSaveService = new VoucherSaveService(
        onAlert || defaultAlertHandler,
        onEligibilityCheckResponse,
      );

      const saveResult = await voucherSaveService.resaveVouchers(
        transformedData,
        false,
      );

      if (saveResult) {
        // ✅ SET FLAG IN LOCAL STORAGE
        localStorage.setItem("voucherResubmitSuccess", "true");
        window.dispatchEvent(new Event('voucher-resubmit'));
        (onAlert || defaultAlertHandler)(
          "success",
          "Vouchers resubmitted successfully!",
        );

        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      (onAlert || defaultAlertHandler)(
        "error",
        "An error occurred during resubmission",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      variant="contained"
      color="primary"
      onClick={handleSubmit}
      disabled={
        isSubmitting ||
        (!answer?.trim() &&
          currentData[0].old_claimed_amount === sendBackClaimed &&
          (currentData[0].service_breakage &&
            currentData[0].service_breakage.length > 0
            ? currentData[0].service_breakage[0].old_claimed_amount ===
            sendBackClaimed
            : true))
      }
      startIcon={
        isSubmitting ? <CircularProgress size={16} color="inherit" /> : null
      }
    >
      {isSubmitting ? "Submitting..." : t("VoucherQuerDialog.ReSubmit")}
    </Button>
  );
};

export default ReSubmitButton;
