import { useState } from "react";
import {
  prepareConsolidationForWorkflow,
  prepareVoucherForWorkflow,
} from "../../../../../components/utis/prepareVoucherForApproval";
import { PostWorkflowAction } from "../../../../../server/api/postWorkflowAction";

interface UseBulkConsolidationActionProps {
  fetchInvoiceGroups: () => void | Promise<any>;
}

export const useBulkConsolidationAction = ({
  fetchInvoiceGroups,
}: UseBulkConsolidationActionProps) => {
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });

  /**
   * Build one merged payload from multiple consolidations in a single pass.
   * consolidations: the selected consolidation objects (each has voucher_list, etc.)
   * action: "A" (approve) | "R" (reject)
   * reason: rejection reason (empty string for approve)
   */
  const _buildMergedPayload = (
    consolidations: any[],
    action: "A" | "R",
    reason: string
  ) => {
    const consolidationList: any[] = [];
    const voucher_short_list: any[] = [];

    for (const consolidation of consolidations) {
      const vouchers: any[] = (consolidation.voucher_list || []).filter(
        (v: any) => v.action_type !== "A" && v.action_type !== "X"
      );
      if (vouchers.length === 0) continue;

      const { voucher_list, date, ...rest } = consolidation;
      const enrichedConsolidated = {
        ...rest,
        id: consolidation.consolidation_id,
        expenses: vouchers,
      };

      consolidationList.push(prepareConsolidationForWorkflow(enrichedConsolidated));

      for (const voucher of vouchers) {
        voucher_short_list.push(prepareVoucherForWorkflow(voucher, action, reason));
      }
    }

    return { consolidationList, voucher_short_list };
  };

  /** Single API call to approve all selected consolidations at once */
  const handleBulkApprove = async (selectedConsolidations: any[]) => {
    if (!selectedConsolidations.length) return;

    setLoading(true);
    try {
      const { consolidationList, voucher_short_list } = _buildMergedPayload(
        selectedConsolidations,
        "A",
        ""
      );

      if (consolidationList.length === 0 || voucher_short_list.length === 0) {
        setAlert({ open: true, type: "error", message: "No eligible vouchers found for bulk approval!" });
        return;
      }

      const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });
      const resData = response?.data || response;

      if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
        setAlert({ open: true, type: "success", message: "Vouchers approved successfully!" });
        await fetchInvoiceGroups();
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Bulk approval failed!" });
      }
    } catch (error: any) {
      console.error("Bulk Approval Error:", error);
      setAlert({
        open: true, type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  /** Single API call to reject all selected consolidations at once */
  const handleBulkReject = async (selectedConsolidations: any[], reason: string) => {
    if (!selectedConsolidations.length) return;

    setLoading(true);
    try {
      const { consolidationList, voucher_short_list } = _buildMergedPayload(
        selectedConsolidations,
        "R",
        reason
      );

      if (consolidationList.length === 0 || voucher_short_list.length === 0) {
        setAlert({ open: true, type: "error", message: "No eligible vouchers found for bulk rejection!" });
        return;
      }

      const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });
      const resData = response?.data || response;

      if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
        setAlert({ open: true, type: "success", message: "Vouchers rejected successfully!" });
        await fetchInvoiceGroups();
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Bulk rejection failed!" });
      }
    } catch (error: any) {
      console.error("Bulk Rejection Error:", error);
      setAlert({
        open: true, type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    alert,
    setAlert,
    handleBulkApprove,
    handleBulkReject,
  };
};