import React, { useEffect, useState } from "react";
import { Button, CircularProgress } from "@mui/material";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { QueryItem } from "../../pages/Dashboard/components/QueryViewer";
import { PostApproverPrevious } from "../../server/api/postApproverPrevious";
import { useTranslation } from "react-i18next";

interface ResubmitInvoiceProps {
  currentData: VoucherExtractedData[];
  currentIndex: number;
  onAlert?: (type: "success" | "error", message: string) => void;
  answer?: string;
  queries?: QueryItem[];
  onSuccess?: () => void;
  onAnswerChange?: (val: string) => void;
}

/* ------------------ HELPERS ------------------ */
const getLastUnansweredQuery = (queries?: QueryItem[]) => {
  if (!Array.isArray(queries)) return undefined;
  return [...queries].reverse().find(q => !q.query_response?.trim());
};

const buildPayload = (
  voucherData: VoucherExtractedData,
  queryId?: number,
  taskId?: number,
  finalQueryText?: string,
  onAnswerChange?: (val: string) => void
) => {
  const invoiceType = voucherData.invoice_type;

  if (invoiceType !== "Hotel") {
    return {
      query_id: queryId,
      query_text: finalQueryText,
      task_ids: [voucherData.current_task_id]
    };
  }

  if (invoiceType === "Hotel") {
    const hotelTaskId = voucherData.service_breakage?.[0]?.task_id;
    return {
      query_id: queryId,
      query_text: finalQueryText,
      task_ids: hotelTaskId ? [hotelTaskId] : []
    };
  }

  const serviceBreakageTotal = voucherData.service_breakage?.reduce(
    (sum, i) => sum + Number.parseFloat(i.approved_amount || "0"),
    0
  ) || 0;

  const currentApprovedAmount = Number.parseFloat(
    voucherData.approved_amount || "0"
  );

  const currentTaskApprovedAmount = voucherData.service_breakage?.reduce(
    (sum, i) => sum + Number.parseFloat(i.current_task_approved_amount || "0"),
    0
  ) || 0;

  const taskWiseApprovedAmount = voucherData.service_breakage?.map(item => {
    const originalApproved = Number.parseFloat(item.approved_amount || "0");
    const proportionalAmount = serviceBreakageTotal > 0
      ? Math.round(
        (originalApproved * currentApprovedAmount) / serviceBreakageTotal
      )
      : 0;
    return {
      task_id: item.task_id,
      approved_amount: proportionalAmount
    };
  }) || [];

  let finalQueryResponse = finalQueryText || "";
  if (
    currentApprovedAmount !== currentTaskApprovedAmount &&
    !finalQueryResponse
  ) {
    finalQueryResponse = "approved amount changed";
    onAnswerChange?.(finalQueryResponse);
  }

  return {
    voucher_id: voucherData.voucher_id,
    task_id: taskId,
    approved_amount: currentApprovedAmount.toString(),
    query_response: finalQueryResponse,
    query_id: queryId,
    task_wise_approved_amount: taskWiseApprovedAmount
  };
};

/* ------------------ COMPONENT ------------------ */
const ApproverReSubmitPreviousButton: React.FC<ResubmitInvoiceProps> = ({
  currentData,
  currentIndex,
  onAlert,
  answer,
  queries,
  onSuccess,
  onAnswerChange
}) => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultAlertHandler = (
    type: "success" | "error",
    message: string
  ) => console.log(`${type.toUpperCase()}: ${message}`);

  const useLocalStorageValue = <T,>(
    key: string,
    defaultValue: T,
    parser: (val: string) => T
  ) => {
    const [value, setValue] = useState<T>(() => {
      const item = localStorage.getItem(key);
      return item ? parser(item) : defaultValue;
    });

    useEffect(() => {
      const handler = () => {
        const item = localStorage.getItem(key);
        setValue(item ? parser(item) : defaultValue);
      };
      window.addEventListener("localStorageChange", handler);
      return () => window.removeEventListener("localStorageChange", handler);
    }, [key, defaultValue]);

    return value;
  };

  const activeTab = useLocalStorageValue(
    "tabbedQueryViewer_activeTab",
    0,
    v => Number.parseInt(v, 10)
  );

  const isFirstTimeQueries = useLocalStorageValue(
    "firstTimeQueries",
    false,
    v => v === "true"
  );

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const voucherData = currentData[0];
      if (!voucherData) throw new Error("No voucher data");

      const lastUnanswered = getLastUnansweredQuery(queries);
      const finalQueryText = answer?.trim() || "";

      const payload = buildPayload(
        voucherData,
        lastUnanswered?.query_id,
        lastUnanswered?.task_id,
        finalQueryText,
        onAnswerChange
      );
      console.log("Payload for resubmission:", payload);
      const response = await PostApproverPrevious(payload);

      if (response.error) {
        throw new Error(response.message || "");
      }

      (onAlert || defaultAlertHandler)(
        "success",
        "Resubmission successful"
      );
      onSuccess?.();
    } catch {
      (onAlert || defaultAlertHandler)(
        "error",
        "An error occurred during resubmission"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      variant="contained"
      color="primary"
      disabled={activeTab === 0 && !isFirstTimeQueries}
      onClick={handleSubmit}
      startIcon={
        isSubmitting ? (
          <CircularProgress size={16} color="inherit" />
        ) : null
      }
    >
      {isSubmitting ? "Submitting..." : t("VoucherQuerDialog.SendBacktoPrevious")}
    </Button>
  );
};

export default ApproverReSubmitPreviousButton;