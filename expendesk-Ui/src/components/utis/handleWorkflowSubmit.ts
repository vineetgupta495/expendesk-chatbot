import { PostWorkflowAction } from "../../server/api/postWorkflowAction";

type WorkflowAction = "A" | "R" | "Q"; // Added "Q"

interface ApprovePayload {
  consolidation_list: any[];
  voucher_short_list: any[];
}

interface HandleWorkflowActionParams {
  workflowAction: WorkflowAction;
  selectedRow: any;
  consolidatedList: any[];
  fromNonTrip?: boolean;
  selectedData: any;
  amount: number;
  defaultAmount: number;
  approvedAmount: string | number;
  claimedAmount: number;
  category?: string;
  buildConsolidationList: () => any[];
  onSuccess?: (data: {
    message: string;
    payload: ApprovePayload;
    resData: any;
  }) => void | Promise<void>;
  onError?: (data: { message: string; resData?: any; error?: any }) => void;
  workflowComments?: string;
}

/* ------------------------ Helpers ------------------------ */

    const actionMap : Record<WorkflowAction, string> = {
      A: "Approved",
      R: "Rejected",
      Q: "Queried",
    };
const ACTION_ERROR_TEXT: Record<WorkflowAction, string> = {
  A: "approval",
  R: "rejection",
  Q: "query",
};

const resolveApprovedAmount = (
  amount: number,
  claimedAmount: number
) =>
  amount === null || amount === undefined || amount === 0
    ? claimedAmount
    : amount;
const cleanConsolidationList = (list: any[]) =>
  list.map(({ hasVouchers, ...rest }) => rest);

const buildVoucherShortList = (
  selectedArray: any[],
  workflowAction: WorkflowAction,
  workflowComments: string,
  approvedAmount: number
) =>
  selectedArray.map((voucher) => ({
    ...voucher,
    approved_amount: approvedAmount,
    workflow_action: workflowAction,
    workflow_comments: workflowComments,
  }));

export const handleWorkflowAction = async ({
  workflowAction,
  selectedRow,
  consolidatedList,
  fromNonTrip,
  selectedData,
  amount,
  claimedAmount,
  buildConsolidationList,
  onSuccess,
  onError,
  workflowComments = "",
}: HandleWorkflowActionParams): Promise<{
  success: boolean;
  message: string;
  data?: any;
  error?: any;
  payload?: ApprovePayload;
}> => {
  if (!selectedRow || !consolidatedList) {
    throw new Error("Missing required parameters: selectedRow or consolidatedList");
  }

  try {
    let voucher_short_list: any[] = [];
    let consolidation_list: any[] = [];
 const approvedAmount = resolveApprovedAmount(amount, claimedAmount);
    if (fromNonTrip) {
      consolidatedList.forEach((consolidation) => {
        const matchedVouchers = (consolidation.voucher_list || []).filter(
          (voucher: any) => voucher.voucher_id === selectedRow.voucher_id
        );
        if (!matchedVouchers.length) return;

        voucher_short_list.push(
          ...buildVoucherShortList(
            matchedVouchers,
            workflowAction,
            workflowComments,
            approvedAmount
          )
        );

        const {
          delegation_from_date,
          delegation_on,
          delegation_to_date,
          step_sequence_id,
          voucher_list,
          matched_vouchers_count,
          approved_amount: _ignored,
          ...restConsolidation
        } = consolidation;

        consolidation_list.push({ ...restConsolidation });

      });
    } else {
      const selectedArray = Array.isArray(selectedData) ? selectedData : [selectedData];

      voucher_short_list = buildVoucherShortList(
        selectedArray,
        workflowAction,
        workflowComments,
        approvedAmount
      );
      consolidation_list = buildConsolidationList();
    }


    const payload: ApprovePayload = {
      consolidation_list: fromNonTrip ? consolidation_list : cleanConsolidationList(consolidation_list),
      voucher_short_list,
    };


    const actionText = actionMap[workflowAction];

    const response = await PostWorkflowAction(payload);
    const resData = response?.data || response;

    if (
      Array.isArray(resData?.voucher_short_list) &&
      resData.voucher_short_list.length > 0
    ) {
      await onSuccess?.({
        message: `Voucher ${actionText} successfully!`,
        payload,
        resData,
      });
      return {
        success: true,
        message: `Voucher ${actionText} successfully!`,
        data: resData,
        payload,
      };
    } else {
      const errorMessage =
        resData?.message || `${actionText} failed!`;

      onError?.({ message: errorMessage, resData });
      return {
        success: false,
        message: errorMessage,
        data: resData,
      };
    }
  } catch (error) {
      const actionText = ACTION_ERROR_TEXT[workflowAction];

      const errorMessage = `Something went wrong during ${actionText}!`;

      onError?.({ message: errorMessage, error });
      return {
      success: false,
      message: errorMessage,
      error,
    };
  }
};
