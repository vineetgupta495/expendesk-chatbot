import React, { useEffect, useState } from "react";
import { Button, CircularProgress } from "@mui/material";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { QueryItem } from "../../../../pages/Dashboard/components/QueryViewer";
import { PostApproverResubmit } from "../../../../server/api/postApproverSubmit";
import { useTranslation } from "react-i18next";

interface ResubmitInvoiceProps {
    currentData: VoucherExtractedData[];
    currentIndex: number;
    onAlert?: (type: 'success' | 'error', message: string) => void;
    onEligibilityCheckResponse?: (response: any) => void;
    answer?: string;
    queries?: QueryItem[];
    onSuccess?: () => void;
    onAnswerChange?: (val: string) => void;
}

const ApproverReSubmitButton: React.FC<ResubmitInvoiceProps> = ({
    currentData,
    onAlert,
    answer,
    queries,
    onSuccess,
    onAnswerChange
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { t } = useTranslation()

    const defaultAlertHandler = (type: 'success' | 'error', message: string) => {
        console.log(`${type.toUpperCase()}: ${message}`);
        // You can replace this with your preferred alert/notification system
        // For example: toast.success(message) or toast.error(message)
    };


  const getLastUnansweredQuery = (queries?: QueryItem[]) => {
    if (!Array.isArray(queries)) return undefined;
    return [...queries].reverse().find(q => !q.query_response?.trim());
  };

  const resolveQueryResponse = (
    answer: string | undefined,
    oldAmount: number,
    newAmount: number
  ) => {
    let response = answer?.trim() ?? "";
    if (oldAmount !== newAmount && !response) {
      response = "approved amount changed";
      onAnswerChange?.(response);
    }

    return response;
  };

  const buildFoodPayload = (
    voucher: VoucherExtractedData,
    queryId?: number
  ) => {
    const approvedAmount = voucher.current_task_approved_amount;
    const oldAmount = Number(
      voucher.current_task_old_approved_amount || 0
    );

    return {
      voucher_id: voucher.voucher_id,
      task_id: voucher.current_task_id,
      approved_amount: approvedAmount,
      query_id: queryId,
      query_response: resolveQueryResponse(
        answer,
        oldAmount,
        Number(approvedAmount)
      ),
      task_wise_approved_amount: [
        {
          task_id: voucher.current_task_id,
          approved_amount: approvedAmount,
        },
      ],
    };
  };

  const buildNonFoodPayload = (
    voucher: VoucherExtractedData,
    queryId?: number,
    taskId?: number
  ) => {
    const serviceTotal =
      voucher.service_breakage?.reduce(
        (sum, i) => sum + Number(i.approved_amount || 0),
        0
      ) || 0;

    const currentApproved = Number(voucher.approved_amount || 0);
    const taskApproved =
      voucher.service_breakage?.reduce(
        (sum, i) => sum + Number(i.current_task_approved_amount || 0),
        0
      ) || 0;

    const taskWiseApproved =
      voucher.service_breakage?.map(item => ({
        task_id: item.task_id,
        approved_amount:
          serviceTotal > 0
            ? Math.round(
                (Number(item.approved_amount || 0) *
                  currentApproved) /
                  serviceTotal
              )
            : 0,
      })) || [];

    return {
      voucher_id: voucher.voucher_id,
      task_id: taskId,
      approved_amount: currentApproved.toString(),
      query_id: queryId,
      query_response: resolveQueryResponse(
        answer,
        taskApproved,
        currentApproved
      ),
      task_wise_approved_amount: taskWiseApproved,
    };
  };

 const handleSubmit = async () => {
  setIsSubmitting(true);

  try {
    const voucher = currentData[0];
    if (!voucher) throw new Error("No voucher data found");

    const lastUnanswered = getLastUnansweredQuery(queries);
    const queryId = lastUnanswered?.query_id;
    const taskId = lastUnanswered?.task_id;

    const payload =
      voucher.invoice_type === "Food"
        ? buildFoodPayload(voucher, queryId)
        : buildNonFoodPayload(voucher, queryId, taskId);

    if (!payload.voucher_id || !payload.query_id) {
      throw new Error("Missing required fields");
    }

    const response = await PostApproverResubmit(payload);

    if (response.error) {
      throw new Error(response.message || "");
    }

    // Set flag in local storage
    localStorage.setItem('approverResubmitSuccess', 'true');

    // Dispatch custom window event
    window.dispatchEvent(new CustomEvent('approverResubmitSuccess', {
      detail: { success: true }
    }));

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


    const useLocalStorageState = (key: string, defaultValue: number) => {
        const [value, setValue] = useState<number>(() => {
            try {
                const item = localStorage.getItem(key);
                return item ? Number.parseInt(item, 10) : defaultValue;
            } catch (error) {
                return defaultValue;
            }
        });

        useEffect(() => {
            const handleStorageChange = (e?: CustomEvent) => {
                try {
                    const item = localStorage.getItem(key);
                    const newValue = item ? Number.parseInt(item, 10) : defaultValue;
                    setValue(newValue);
                } catch (error) {
                    setValue(defaultValue);
                }
            };

            window.addEventListener('localStorageChange', handleStorageChange as EventListener);

            return () => {
                window.removeEventListener('localStorageChange', handleStorageChange as EventListener);
            };
        }, [key, defaultValue]);

        return value;
    };

    // In your component where the button is:
    const activeTab = useLocalStorageState('tabbedQueryViewer_activeTab', 0);

    // Render the button
    return (
        <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={activeTab === 1 && localStorage.getItem('firstTimeQueries') !== 'true'}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
        >
            {isSubmitting ? "Submitting..." : t("VoucherQuerDialog.ReSubmit")}
        </Button>
    );
};

export default ApproverReSubmitButton;
