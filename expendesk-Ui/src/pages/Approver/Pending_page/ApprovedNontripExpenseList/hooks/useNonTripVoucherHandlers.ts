import { useCallback, useEffect, useState } from 'react';
import { VoucherExtractedData } from '../../../../../intefaces/InvoiceTypeInterface';
import { authService } from '../../../../../services/api';
import { GetPendingNonTripVoucherList } from '../../../../../server/api/pendingNonTripApi';
import { GetSubmittedVoucherDetails } from '../../../../../server/api/getVoucherDetails';
import { GetApproverQueryVoucherList } from '../../../../../server/api/GetApproverQuery';
import { GetDuplicateVoucherById } from '../../../../../server/api/getDuplicateVoucherById';
import { PostWorkflowAction } from '../../../../../server/api/postWorkflowAction';
import { prepareConsolidationForWorkflow, prepareVoucherForWorkflow } from '../../../../../components/utis/prepareVoucherForApproval';
import { PostRevokeQuery } from '../../../../../server/api/postRevokeQuery';
import { PostApproverResubmit } from '../../../../../server/api/postApproverSubmit';
import { PostApproverPrevious } from '../../../../../server/api/postApproverPrevious';

interface InvoiceGroup {
  consolidation_list: any[] | null;
  non_hotel_consolidations: any[];
  hotel_consolidations: any[];
}

interface QueryConversation {
  query_id: number;
  query_text: string;
  query_response: string | null;
  response_by: string | null;
  response_on: string | null;
  has_pending_parent_query: boolean;
}

export const useNonTripHandlers = () => {
  const [openVoucherModal, setOpenVoucherModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [openQueryDialog, setOpenQueryDialog] = useState(false);
  const [selectedQueryVoucher, setSelectedQueryVoucher] = useState<any | null>(null);
  const [openExceptionModal, setOpenExceptionModal] = useState(false);
  const [selectedVoucherReject, setselectedVoucherReject] = useState<any | null>(null);
  const [openRejectedModal, setOpenRejectedModal] = useState(false);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [approveData, setApproveData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [invoiceGroups, setInvoiceGroups] = useState<InvoiceGroup | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [consolidatedList, setConsolidatedList] = useState<any[]>([]);
  const [fromNonTrip, setFromNonTrip] = useState<boolean>(false);
  const [claimedAmount, setClaimedAmount] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [tripName, setTripName] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);
  const [conversation, setConversation] = useState<QueryConversation[]>([]);
  const [isQueryFetchComplete, setIsQueryFetchComplete] = useState(false);
  const [queryData, setQueryData] = useState<any>(null);
  const [selectedConsolidation, setSelectedConsolidation] = useState<any>(null);
  const [selectedVouchers, setSelectedVouchers] = useState<any[]>([]);
  const [currentSubmittedDuplicateVoucher, setCurrentSubmittedDuplicateVoucher] = useState<VoucherExtractedData[]>([]);
  const [currentVouchers, setCurrentVouchers] = useState<VoucherExtractedData | null>(null);
  const [selecedData, setSelectedData] = useState<any>(null);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);

  // New state variables
  const [nextConversation, setNextConversation] = useState<QueryConversation[]>([]);
  const [hasPendingParentQuery, setHasPendingParentQuery] = useState(false);
  const [nextHasPendingParentQuery, setNextHasPendingParentQuery] = useState(false);
  const [currentTaskApprovedAmount, setCurrentTaskApprovedAmount] = useState<number | null>(null);
  const [tripFromDate, setTripFromDate] = useState("");
  const [tripToDate, setTripToDate] = useState("");

  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    open: false,
    type: 'success',
    message: '',
  });

  const employee_id = parseInt(authService.getEmployeeId()?.toString() || '0', 10);

  const fetchInvoiceGroups = async () => {
    try {
      setLoading(true);
      const payload = {
        employee_id: employee_id,
        statuses: ["S", "Q", "A", "B", "C","x"],
      };

      const response = await GetPendingNonTripVoucherList(payload);
      setInvoiceGroups(response.data[0]);
    } catch (error) {
      console.error('Error fetching invoice groups:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoiceGroups();
  }, []);

  const handleViewVoucher = async (row: any) => {
    setFromNonTrip(true);
    setSelectedData(row);
    console.log("row.id", row);

    if (!invoiceGroups) {
      console.warn("invoiceGroups not ready");
      return;
    }

    try {
      const response = await GetSubmittedVoucherDetails(row.voucher_id);
      const compResult = response?.data?.comparison_result;
      const originalData = response?.data?.original_voucher;
      setOriginalData(originalData);
      setComparisonResult(compResult);

      if (response?.data) {
        const voucher = response.data.voucher;
        setSelectedRow(voucher);
        setOpenVoucherModal(true);
        const matchedConsolidation = invoiceGroups.non_hotel_consolidations.find((consolidation: any) =>
          consolidation.voucher_list?.some((v: any) => v.voucher_id == row.voucher_id)
        );
        console.log("matchedConsolidation", matchedConsolidation);
        if (matchedConsolidation) {
          setConsolidatedList([matchedConsolidation]);
        } else {
          console.warn("No matching consolidation found for voucher_id", row.voucher_id);
        }
      } else {
        console.warn("Voucher not found from API");
      }
    } catch (error) {
      console.error("Error fetching voucher details:", error);
    }
  };

  const handleViewException = (row: any) => {
    setSelectedRow(row);
    setOpenExceptionModal(true);
  };

  const handleViewQueryVoucher = async (row: any) => {
    console.log("row**", row);

    const selectedTaskId = row.task_id;
    const selectedVoucherId = row.voucher_id;
    const nextTaskId = row.next_task_id;
    const currentTaskApprovedAmount = row.current_task_approved_amount;

    if (!selectedTaskId || !selectedVoucherId) return;

    setSelectedTaskId(Number(selectedTaskId));
    setCurrentTaskApprovedAmount(currentTaskApprovedAmount);
    setAnswerText("");

    // Find consolidation details for non-trip expenses
    let selectedTripName = "";
    
    if (invoiceGroups) {
      const allConsolidations = [
        ...(invoiceGroups.non_hotel_consolidations || []),
        ...(invoiceGroups.hotel_consolidations || [])
      ];
      
      for (const consolidation of allConsolidations) {
        const foundVoucher = consolidation.voucher_list?.find(
          (v: any) => v.voucher_id === selectedVoucherId
        );
        if (foundVoucher) {
          selectedTripName = consolidation.expense_type || "Non-Trip Expense";
          break;
        }
      }
    }

    setTripName(selectedTripName);

    try {
      setLoading(true);

      // -------- CURRENT TASK --------
      const currentResponse = await GetApproverQueryVoucherList({
        task_id: Number(selectedTaskId),
      });

      const taskList = currentResponse.data || [];

      const sortedTasks = taskList.sort(
        (a: any, b: any) => a.task_id - b.task_id
      );

      const mergedThread = sortedTasks
        .flatMap((task: any) => task.queries || [])
        .map((q: any) => ({
          query_id: q.query_id,
          query_text: q.query_text,
          query_response: q.query_response,
          response_by: q.response_by,
          response_on: q.response_on,
          has_pending_parent_query: q.has_pending_parent_query,
        }));

      setQueryData(taskList);
      setConversation(mergedThread);

      // Extract has_pending_parent_query from the latest query in current conversation
      if (mergedThread.length > 0) {
        const latestCurrentQuery = mergedThread[mergedThread.length - 1];
        setHasPendingParentQuery(latestCurrentQuery.has_pending_parent_query || false);
      } else {
        setHasPendingParentQuery(false);
      }

      // -------- NEXT TASK (if exists) --------
      if (nextTaskId) {
        const nextResponse = await GetApproverQueryVoucherList({
          task_id: Number(nextTaskId),
        });

        const nextTaskList = nextResponse.data || [];
        
        const nextMergedThread = nextTaskList
          .sort((a: any, b: any) => a.task_id - b.task_id)
          .flatMap((task: any) => task.queries || [])
          .map((q: any) => ({
            query_id: q.query_id,
            query_text: q.query_text,
            query_response: q.query_response,
            response_by: q.response_by,
            response_on: q.response_on,
            has_pending_parent_query: q.has_pending_parent_query,
          }));

        setNextConversation(nextMergedThread);
        
        // Extract has_pending_parent_query from the latest query in next conversation
        if (nextMergedThread.length > 0) {
          const latestNextQuery = nextMergedThread[nextMergedThread.length - 1];
          setNextHasPendingParentQuery(latestNextQuery.has_pending_parent_query || false);
        } else {
          setNextHasPendingParentQuery(false);
        }
      } else {
        setNextConversation([]);
        setNextHasPendingParentQuery(false);
      }

      setOpenThreadDialog(true);
      setIsQueryFetchComplete(true);
    } catch (error) {
      console.error("Error fetching query data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuery = useCallback(async (comment: string, consoliList: any[]) => {
    if (!selectedTaskId || !comment?.trim()) return;

    setLoading(true);

    try {
      const matchedGroup = consoliList.find((group: any) =>
        Array.isArray(group.voucher_list) &&
        group.voucher_list.some((v: any) => v.task_id === selectedTaskId)
      );

      if (!matchedGroup) {
        setAlert({
          open: true,
          type: 'error',
          message: 'No matching voucher group found!',
        });
        return;
      }

      const matchedVoucher = matchedGroup.voucher_list.find(
        (v: any) => v.task_id === selectedTaskId
      );

      if (!matchedVoucher) {
        throw new Error("Matching voucher not found in selected group.");
      }

      // Check if next conversation has queries and current conversation has queries
      const hasNextQueries = nextConversation && nextConversation.length > 0;
      const hasCurrentQueries = conversation && conversation.length > 0;

      // Logic:
      // 1. Both null → PostWorkflowAction
      // 2. Next task_id not available (next is null) but current task_id available with queries array null → PostWorkflowAction
      // 3. Otherwise → PostApproverPrevious

      const shouldUseWorkflowAction = (!hasNextQueries && !hasCurrentQueries) || !hasNextQueries;

      if (shouldUseWorkflowAction) {
        // Use PostWorkflowAction API
        const enrichedGroup = {
          ...matchedGroup,
          id: matchedGroup.consolidation_id,
          expenses: matchedGroup.voucher_list,
        };

        const consolidationList = [prepareConsolidationForWorkflow(enrichedGroup)];
        const voucherItem = prepareVoucherForWorkflow(matchedVoucher, 'Q', comment);
        const voucher_short_list = [voucherItem];

        const queryPayload = {
          consolidation_list: consolidationList,
          voucher_short_list,
        };

        console.log("the PostWorkflowAction payload", queryPayload);

        const response = await PostWorkflowAction(queryPayload);
        const resData = response?.data || response;

        if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
          setAlert({
            open: true,
            type: 'success',
            message: 'Query sent successfully!',
          });

          if (typeof fetchInvoiceGroups === 'function') {
            await fetchInvoiceGroups();
          }

          setAnswerText("");

          setTimeout(() => {
            setOpenVoucherModal(false);
            setOpenQueryDialog(false);
            setOpenThreadDialog(false);
          }, 100);
        } else {
          setAlert({
            open: true,
            type: 'error',
            message: resData?.message || 'Query failed!',
          });
        }
      } else {
        // Use PostApproverPrevious API
        // Take the FIRST (oldest) query from next conversation
        const firstNextQuery = nextConversation[0];
        const queryIdToUse = firstNextQuery.query_id;

        if (!queryIdToUse) {
          setAlert({
            open: true,
            type: 'error',
            message: 'No query ID found in next conversation!',
          });
          return;
        }

        const approverPreviousPayload = {
          query_id: queryIdToUse,
          query_text: comment,
          task_ids: [selectedTaskId]
        };

        console.log("the PostApproverPrevious payload", approverPreviousPayload);

        const response = await PostApproverPrevious(approverPreviousPayload);
        const resData = response?.data || response;

        if (resData?.success || resData?.status === 'success' || response?.status === 200) {
          setAlert({
            open: true,
            type: 'success',
            message: 'Query sent successfully!',
          });

          if (typeof fetchInvoiceGroups === 'function') {
            await fetchInvoiceGroups();
          }

          setAnswerText("");

          setTimeout(() => {
            setOpenVoucherModal(false);
            setOpenQueryDialog(false);
            setOpenThreadDialog(false);
          }, 100);
        } else {
          setAlert({
            open: true,
            type: 'error',
            message: resData?.message || 'Query failed!',
          });
        }
      }
    } catch (error: any) {
      setAlert({
        open: true,
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Something went wrong!',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedTaskId, nextConversation, conversation, fetchInvoiceGroups]);

  const handleRevokeQuery = async (taskId: number) => {
    if (!taskId) {
      setAlert({
        open: true,
        type: 'error',
        message: 'Task ID is required to revoke query',
      });
      return;
    }

    setLoading(true);
    console.log("taskId", taskId);
    try {
      const response = await PostRevokeQuery(taskId);

      if (response?.data) {
        setAlert({
          open: true,
          type: 'success',
          message: 'Query revoked successfully!',
        });

        // Refresh the trip data after successful revoke
        await fetchInvoiceGroups();
      } else {
        setAlert({
          open: true,
          type: 'error',
          message: 'Failed to revoke query',
        });
      }
    } catch (error: any) {
      setAlert({
        open: true,
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Failed to revoke query',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendApprover = async (
    approvedAmount: number,
    queryResponse: string,
    consoliList: any[],
    queryId: number // This will be the query_id from next conversation
  ) => {
    if (!selectedTaskId || !queryId) {
      setAlert({
        open: true,
        type: 'error',
        message: 'Task ID or Query ID is missing!',
      });
      return;
    }

    setLoading(true);

    try {
      // Find the matched group based on selectedTaskId (current task)
      const matchedGroup = consoliList.find((group: any) =>
        Array.isArray(group.voucher_list) &&
        group.voucher_list.some((v: any) => v.task_id === selectedTaskId)
      );

      if (!matchedGroup) {
        setAlert({
          open: true,
          type: 'error',
          message: 'No matching voucher group found!',
        });
        return;
      }

      const matchedVoucher = matchedGroup.voucher_list.find(
        (v: any) => v.task_id === selectedTaskId
      );

      if (!matchedVoucher) {
        throw new Error("Matching voucher not found in selected group.");
      }

      const approverPayload = {
        voucher_id: matchedVoucher.voucher_id || matchedVoucher.id,
        task_id: selectedTaskId, // Current task_id (128 in your example)
        approved_amount: approvedAmount,
        query_id: queryId, // Latest query_id from next conversation (128 in your example)
        query_response: queryResponse,
        task_wise_approved_amount: [
          {
            task_id: selectedTaskId, // Current task_id
            approved_amount: approvedAmount
          }
        ]
      };

      const response = await PostApproverResubmit(approverPayload);
      
      const resData = response?.data || response;

      if (resData?.success || resData?.status === 'success' || response?.status === 200) {
        // Set flag in local storage
        localStorage.setItem('approverResubmitSuccess', 'true');
 
        // Dispatch custom window event
        window.dispatchEvent(new CustomEvent('approverResubmitSuccess', {
          detail: { success: true }
        }));

        setAlert({
          open: true,
          type: 'success',
          message: 'Approver resubmit successful!',
        });

        if (typeof fetchInvoiceGroups === 'function') {
          await fetchInvoiceGroups();
        }

        setAnswerText("");

        setTimeout(() => {
          setOpenVoucherModal(false);
          setOpenQueryDialog(false);
          setOpenThreadDialog(false);
        }, 100);
      } else {
        setAlert({
          open: true,
          type: 'error',
          message: resData?.message || 'Approver resubmit failed!',
        });
      }
    } catch (error: any) {
      setAlert({
        open: true,
        type: 'error',
        message: error?.response?.data?.message || error?.message || 'Something went wrong!',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateVoucher = async (
    row: { id: number },
  ) => {
    try {
      const response = await GetDuplicateVoucherById(row.id);
      if (response?.data) {
        setCurrentVouchers(response.data.current_voucher);
        setCurrentSubmittedDuplicateVoucher(response.data.duplicate_vouchers);
      }
    }
    catch (error) {
      console.error("Error fetching voucher details:", error);
    }
  };

  const handleViewRejectVoucher = (data: {
    consolidation_id: number;
    consolidation_list: any[];
    voucher_list?: any[];
    expense_type: string;
    remarks: string;
    consolidatedApprovedAmounts?: any
  }) => {
    const { consolidation_id, consolidation_list, consolidatedApprovedAmounts } = data;
    const foundConsolidation = consolidation_list?.find(
      (item: any) => item.consolidation_id === consolidation_id
    );

    console.log("foundConsolidation", foundConsolidation);

    let selectedConsolidation = null;

    if (foundConsolidation) {
      selectedConsolidation = { ...foundConsolidation };

      if (consolidatedApprovedAmounts && consolidatedApprovedAmounts[consolidation_id] !== undefined) {
        const approvedAmount = consolidatedApprovedAmounts[consolidation_id];
        selectedConsolidation.approved_amount = approvedAmount;
      } else {
        selectedConsolidation.approved_amount = selectedConsolidation.claimed_amount;
      }
    }

    setSelectedConsolidation(selectedConsolidation);
    console.log("selectedConsolidation after update", selectedConsolidation);

    const consolidationVouchers = selectedConsolidation?.voucher_list || [];
    setSelectedVouchers(consolidationVouchers);
    setselectedVoucherReject(data);
    setOpenRejectedModal(true);
  };

  const handleRejectSubmit = async (comment: string, context?: { data?: any }) => {
    setLoading(true);

    if (!selectedConsolidation || !selectedVouchers || selectedVouchers.length === 0) {
      setAlert({
        open: true,
        type: 'error',
        message: 'Required data is missing. Please try again.',
      });
      setLoading(false);
      return;
    }

    const vouchersWithAction = selectedVouchers.map((voucher: any) => ({
      ...voucher,
      workflow_action: 'R',
      workflow_comments: comment || '',
      approved_amount: voucher.approved_amount || voucher.claimed_amount || voucher.voucher_amount || 0,
    }));

    const {
      voucher_list,
      delegation_from_date,
      delegation_on,
      delegation_to_date,
      step_sequence_id,
      ...cleanConsolidation
    } = selectedConsolidation;

    const rejectPayload = {
      consolidation_list: [cleanConsolidation],
      voucher_short_list: vouchersWithAction,
    };

    try {
      const response = await PostWorkflowAction(rejectPayload);
      const resData = response?.data || response;

      if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
        setAlert({
          open: true,
          type: 'success',
          message: 'rejected successfully!',
        });

        if (typeof fetchInvoiceGroups === 'function') {
          await fetchInvoiceGroups();
        } else {
          console.warn('⚠️ fetchInvoiceGroups is not defined for non-trip flow');
        }
      }
    } catch (error: any) {
      console.error('Error during rejection:', error);
      setAlert({
        open: true,
        type: 'error',
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong during rejection!',
      });
    } finally {
      setOpenRejectedModal(false);
      setLoading(false);
    }
  };

  const handleTriggerApprove = (data: {
    consolidation_id: number;
    consolidation_list: any[];
    voucher_list?: any[];
    expense_type: string;
    remarks: string;
    consolidatedApprovedAmounts?: any
  }) => {
    console.log("trigger");
    const { consolidation_id, consolidation_list, voucher_list, consolidatedApprovedAmounts } = data;

    const foundConsolidation = consolidation_list?.find(
      (item: any) => item.consolidation_id === consolidation_id
    );

    console.log("foundConsolidation", foundConsolidation);

    let selectedConsolidation = null;

    if (foundConsolidation) {
      selectedConsolidation = { ...foundConsolidation };

      if (consolidatedApprovedAmounts && consolidatedApprovedAmounts[consolidation_id] !== undefined) {
        const approvedAmount = consolidatedApprovedAmounts[consolidation_id];
        selectedConsolidation.approved_amount = approvedAmount;
      } else {
        selectedConsolidation.approved_amount = selectedConsolidation.claimed_amount;
      }
    }

    setSelectedConsolidation(selectedConsolidation);
    console.log("selectedConsolidation after update", selectedConsolidation);

    const consolidationVouchers = selectedConsolidation?.voucher_list || [];
    setSelectedVouchers(consolidationVouchers);
    setApproveData(data);
    setOpenApproveDialog(true);
  };

  const handleApproveSubmit = async (data?: any) => {
    setLoading(true);

    if (!selectedConsolidation || !selectedVouchers || selectedVouchers.length === 0) {
      setAlert({
        open: true,
        type: 'error',
        message: 'Required data is missing. Please try again.',
      });
      setLoading(false);
      return;
    }

    const vouchersWithAction = selectedVouchers.map((voucher: any) => ({
      ...voucher,
      workflow_action: 'A',
      workflow_comments: "",
      approved_amount: voucher.approved_amount || voucher.claimed_amount || voucher.voucher_amount || 0,
    }));

    // Destructure and remove unwanted fields
    const {
      voucher_list,
      delegation_from_date,
      delegation_on,
      delegation_to_date,
      step_sequence_id,
      ...cleanConsolidation
    } = selectedConsolidation;

    const approvePayload = {
      consolidation_list: [cleanConsolidation],
      voucher_short_list: vouchersWithAction,
    };

    console.log("approvePayload", approvePayload);

    try {
      const response = await PostWorkflowAction(approvePayload);
      const resData = response?.data || response;

      if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
        setAlert({
          open: true,
          type: 'success',
          message: 'approved successfully!',
        });

        if (typeof fetchInvoiceGroups === 'function') {
          await fetchInvoiceGroups();
        } else {
          console.warn('⚠️ fetchInvoiceGroups is not defined for non-trip flow');
        }
      }
    } catch (error: any) {
      console.error('Error during approval:', error);
      setAlert({
        open: true,
        type: 'error',
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong during approval!',
      });
    } finally {
      setOpenApproveDialog(false);
      setLoading(false);
    }
  };

  return {
    loading,
    invoiceGroups,
    openVoucherModal,
    selectedRow,
    openQueryDialog,
    openRejectedModal,
    selectedVoucherReject,
    selectedQueryVoucher,
    openExceptionModal,
    openApproveDialog,
    approveData,
    category,
    claimedAmount,
    consolidatedList,
    fromNonTrip,
    queryData,
    openThreadDialog,
    isQueryFetchComplete,
    conversation,
    tripName,
    answerText,
    alert,
    currentSubmittedDuplicateVoucher,
    currentVouchers,
    selecedData,
    originalData,
    comparisonResult,
    // New returns
    nextConversation,
    hasPendingParentQuery,
    nextHasPendingParentQuery,
    currentTaskApprovedAmount,
    tripFromDate,
    tripToDate,
    // Setters
    setAlert,
    setOpenThreadDialog,
    setAnswerText,
    fetchInvoiceGroups,
    setOpenExceptionModal,
    setOpenVoucherModal,
    setOpenRejectedModal,
    setOpenQueryDialog,
    setOpenApproveDialog,
    setNextConversation,
    // Handlers
    handleViewVoucher,
    handleViewException,
    handleViewQueryVoucher,
    handleSendQuery,
    handleViewRejectVoucher,
    handleDuplicateVoucher,
    handleRejectSubmit,
    handleTriggerApprove,
    handleApproveSubmit,
    handleRevokeQuery,
    handleSendApprover
  };
};