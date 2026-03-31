import { useEffect, useState } from 'react';
import VoucherExpenseTableColumns from '../../../../components/utis/approverVoucherColumn';
import { authService } from '../../../../services/api';
import { GetPendingTripVoucherList } from '../../../../server/api/pendingTripApi';
import { GetApproverQueryVoucherList } from '../../../../server/api/GetApproverQuery';
import { PostWorkflowAction } from '../../../../server/api/postWorkflowAction';
import { prepareConsolidationForWorkflow, prepareVoucherForWorkflow } from '../../../../components/utis/prepareVoucherForApproval';
import { GetSubmittedVoucherDetails } from '../../../../server/api/getVoucherDetails';
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { GetDuplicateVoucherById } from '../../../../server/api/getDuplicateVoucherById';
import { PostRevokeQuery } from '../../../../server/api/postRevokeQuery';
import { PostApproverResubmit } from '../../../../server/api/postApproverSubmit';
import { PostApproverPrevious } from '../../../../server/api/postApproverPrevious';
import { useQueryClient } from '@tanstack/react-query';


interface UseTripListHandlersProps {
  onDataAvailability?: (hasData: boolean) => void;
}
export const useTripListHandlers = ({ onDataAvailability }: UseTripListHandlersProps = {}) => {
  const [tripData, setTripData] = useState<any[]>([]);
  const [expandedTripId, setExpandedTripId] = useState<number | null>(null);
  const [selectedRowsMap, setSelectedRowsMap] = useState<{ [tripId: number]: number[] }>({});
  const [openVoucherModal, setOpenVoucherModal] = useState(false);
  const [openExceptionModal, setOpenExceptionModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [queryData, setQueryData] = useState<any>(null);
  const [openQueryDialog, setOpenQueryDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [consolidatedList, setConsolidatedList] = useState<any[]>([]);
  const [openThreadDialog, setOpenThreadDialog] = useState(false);
  const [conversation, setConversation] = useState<{ query_id: any; query_text: any; query_response: any; response_by: any; response_on: any; }[]>([]);
  const [tripName, setTripName] = useState("");
  const [tripFromDate, setTripFromDate] = useState("");
  const [tripToDate, setTripToDate] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const [currentSubmittedDuplicateVoucher, setCurrentSubmittedDuplicateVoucher] = useState<VoucherExtractedData[]>([]);
  const [currentVouchers, setCurrentVouchers] = useState<VoucherExtractedData | null>(null);
  const [selectedTripDto, setSelectedTripDto] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);
  const [persistentExpandedTripId, setPersistentExpandedTripId] = useState<number | null>(null);
  const [nextQueryData, setNextQueryData] = useState<any[]>([]);
  const [nextConversation, setNextConversation] = useState<any[]>([]);
  const [currentTaskApprovedAmount, setCurrentTaskApprovedAmount] = useState<string | null>(null);
  const [hasPendingParentQuery, setHasPendingParentQuery] = useState<boolean>(false);
  const [nextHasPendingParentQuery, setNextHasPendingParentQuery] = useState<boolean>(false);
  const [alert, setAlert] = useState({
    open: false,
    type: 'success' as 'success' | 'error',
    message: '',
  });
  const queryClient = useQueryClient();
  const employee_id = parseInt(authService.getEmployeeId()?.toString() || '0', 10);
  const fetchTrips = async () => {
    try {
      setLoading(true);

      const payload = {
        employee_id: employee_id,
        statuses: ["S", "Q", "A", "B", "C", "x"],
      };

      const response = await GetPendingTripVoucherList(payload);
      setTripData(response.data || []);

      if (persistentExpandedTripId && response.data?.length > 0) {
        const matchedTrip = response.data.find(
          (trip: any) => parseInt(trip.trip_id) === persistentExpandedTripId
        );

        if (matchedTrip) {
          setExpandedTripId(persistentExpandedTripId);
          setSelectedTripDto(matchedTrip);
        } else {
          // Trip no longer exists, clear the persistent state
          setPersistentExpandedTripId(null);
          setExpandedTripId(null);
          setSelectedTripDto(null);
        }
      }

      if (onDataAvailability) {
        onDataAvailability(response.data.length > 0);
      }
    } catch (error) {
      console.error("Error fetching trips:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();

    const handleApproverResubmit = (event: any) => {
      if (event.detail?.success) {
        fetchTrips();
      }
    };

    window.addEventListener("approverResubmitSuccess", handleApproverResubmit);

    return () => {
      window.removeEventListener("approverResubmitSuccess", handleApproverResubmit);
    };
  }, []);

  const handleExpand = (tripId: number, trip: any, forceExpand: boolean = false) => {

    setExpandedTripId((prev) => {
      const isExpanding = forceExpand || prev !== tripId;

      if (isExpanding) {
        setSelectedTripDto(trip);
        setPersistentExpandedTripId(tripId);
      } else {
        setSelectedTripDto(null);
        setPersistentExpandedTripId(null);
      }

      return isExpanding ? tripId : null;
    });
  };

  const buildConversationFromTaskList = (taskList: any[]) => {
    if (!Array.isArray(taskList)) return [];

    return taskList.flatMap((task: any) =>
      (task.queries || []).map((q: any) => ({
        query_id: q.query_id,
        query_text: q.query_text,
        query_by: q.query_by,
        query_on: q.query_on,

        // ✅ TAKE RESPONSE DIRECTLY FROM API
        query_response: q.query_response ?? null,
        response_by: q.response_by ?? null,
        response_on: q.response_on ?? null,

        task_id: q.task_id,
        task_status: q.task_status,

        // ✅ ADD THIS - Include the has_pending_parent_query flag
        has_pending_parent_query: q.has_pending_parent_query ?? false,
        parent_query_id: q.parent_query_id ?? null,
      }))
    );
  };

  const handleViewQueryVoucher = async (row: any) => {
    const selectedTaskId = row.task_id;
    const selectedVoucherId = row.voucher_id;
    const nextTaskId = row.next_task_id;
    const currentTaskApprovedAmount = row.current_task_approved_amount;
    setCurrentTaskApprovedAmount(currentTaskApprovedAmount);
    if (!selectedTaskId || !selectedVoucherId) return;

    let selectedTripName = "";
    let selectedTripFromDate = "";
    let selectedTripToDate = "";
    for (const trip of tripData) {
      for (const consolidation of trip.consolidation_list || []) {
        const foundVoucher = consolidation.voucher_list?.find(
          (v: any) => v.voucher_id === selectedVoucherId
        );
        if (foundVoucher) {
          selectedTripName = trip.trip_name || "";
          selectedTripFromDate = trip.from_date || "";
          selectedTripToDate = trip.to_date || "";
          break;
        }
      }
      if (selectedTripName) break;
    }

    setSelectedTaskId(Number(selectedTaskId));
    setTripName(selectedTripName);
    setTripFromDate(selectedTripFromDate);
    setTripToDate(selectedTripToDate);
    setAnswerText("");

    try {
      setLoading(true);

      // -------- PREVIOUS TASK --------
      const currentResponse = await GetApproverQueryVoucherList({
        task_id: Number(selectedTaskId),
      });
      queryClient.invalidateQueries({
        queryKey: ["myQueriesCount"],
      });
      const currentConversation = buildConversationFromTaskList(
        currentResponse.data || []
      );

      setConversation(currentConversation);
      // Extract has_pending_parent_query from the latest query in current conversation
      if (currentConversation.length > 0) {
        const latestCurrentQuery = currentConversation[currentConversation.length - 1];
        setHasPendingParentQuery(latestCurrentQuery.has_pending_parent_query || false);
      } else {
        setHasPendingParentQuery(false);
      }

      // -------- NEXT TASK --------
      if (nextTaskId) {
        const nextResponse = await GetApproverQueryVoucherList({
          task_id: Number(nextTaskId),
        });

        const nextConversation = buildConversationFromTaskList(
          nextResponse.data || []
        );

        setNextConversation(nextConversation);
        // Extract has_pending_parent_query from the latest query in next conversation
        if (nextConversation.length > 0) {
          const latestNextQuery = nextConversation[nextConversation.length - 1];
          setNextHasPendingParentQuery(latestNextQuery.has_pending_parent_query || false);
        } else {
          setNextHasPendingParentQuery(false);
        }
      } else {
        setNextConversation([]);
        setNextHasPendingParentQuery(false);
      }

      setOpenThreadDialog(true);
    } catch (e) {
      console.error("Query fetch error", e);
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
      queryClient.invalidateQueries({
        queryKey: ["myQueriesCount"],
      });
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

        if (typeof fetchTrips === 'function') {
          await fetchTrips();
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
  const handleSendQuery = async (comment: string, consoliList: any[]) => {

    if (!selectedTaskId) return;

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
        let consolidationList: any[] = [];
        let voucher_short_list: any[] = [];

        const enrichedGroup = {
          ...matchedGroup,
          id: matchedGroup.consolidation_id,
          expenses: matchedGroup.voucher_list,
        };
        consolidationList = [prepareConsolidationForWorkflow(enrichedGroup)];

        const voucherItem = prepareVoucherForWorkflow(matchedVoucher, 'Q', comment);
        voucher_short_list.push(voucherItem);

        const queryPayload = {
          consolidation_list: consolidationList,
          voucher_short_list,
        };
        console.log("the PostWorkflowAction payload", queryPayload);

        const response = await PostWorkflowAction(queryPayload);
        queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
        const resData = response?.data || response;

        if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
          setAlert({
            open: true,
            type: 'success',
            message: 'Query sent successfully!',
          });

          if (typeof fetchTrips === 'function') {
            await fetchTrips();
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

          if (typeof fetchTrips === 'function') {
            await fetchTrips();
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
  };


  const handleRowSelectionChange = (tripId: number, rows: number[]) => {
    setSelectedRowsMap(prev => ({ ...prev, [tripId]: rows }));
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
    }
  };
  const handelLiquorIconClick = async (
    row: { id: number; category: string; date: string; claimedAmount: string },
    trip: any,
    consolidatedDataList: any[]
  ) => {
    setLoading(true);
    try {
      const response = await GetSubmittedVoucherDetails(row.id);

      if (response?.data?.voucher) {
        const voucher = response.data?.voucher;

        const matchedConsolidated = consolidatedDataList.find((consolidatedItem: any) => {
          if (!Array.isArray(consolidatedItem.voucher_list)) {
            return false;
          }
          return consolidatedItem.voucher_list.some((voucherItem: any) =>
            voucherItem.voucher_id === row.id
          );
        });


        if (matchedConsolidated?.voucher_list) {

          const specificMatchedVoucher = matchedConsolidated.voucher_list.find(
            (voucherItem: any) => voucherItem.voucher_id === row.id
          )
        } else {
          console.warn("No matching voucher list found or voucher_list missing.");
        }

        setSelectedRow(voucher);
        setOpenVoucherModal(true);
        setCategory(row.category);
        setDate(row.date);
      } else {
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleViewVoucher = async (
    row: any,
    trip: any,
    consolidatedDataList: any[],

  ) => {

    const selectedVoucherId = row.voucher_id;
    let selectedTripName = "";
    let selectedTripFromDate = "";
    let selectedTripToDate = "";
    for (const trip of tripData) {
      for (const consolidation of trip.consolidation_list || []) {
        const foundVoucher = consolidation.voucher_list?.find(
          (v: any) => v.voucher_id === selectedVoucherId
        );
        if (foundVoucher) {
          selectedTripName = trip.trip_name || "";
          selectedTripFromDate = trip.from_date || "";
          selectedTripToDate = trip.to_date || "";
          break;
        }
      }
      if (selectedTripName) break;
    }
    setTripName(selectedTripName);
    setTripFromDate(selectedTripFromDate);
    setTripToDate(selectedTripToDate);
    setLoading(true);
    try {
      const response = await GetSubmittedVoucherDetails(row.voucher_id);
      const compResult = response?.data?.comparison_result;
      const originalData = response?.data?.original_voucher;
      setOriginalData(originalData);
      setComparisonResult(compResult);

      if (response?.data?.voucher) {
        const voucher = response.data.voucher;
        setSelectedRow(voucher);
        setOpenVoucherModal(true);
        setCategory(row.expense_type);
        setDate(row.invoice_date);
      } else {
        console.warn("Voucher not found from API");
      }
    } catch (error) {
      console.error("Error fetching voucher details:", error);
    }
    finally {
      setLoading(false);
    }
  };

  const handleViewException = (row: any) => {
    setSelectedRow(row);
    setOpenExceptionModal(true);
  };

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

    try {
      const response = await PostRevokeQuery(taskId);
 
      queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
      if (response?.data) {
        setAlert({
          open: true,
          type: 'success',
          message: 'Query revoked successfully!',
        });

        await fetchTrips();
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

  return {
    tripData,
    loading,
    expandedTripId,
    selectedRowsMap,
    openVoucherModal,
    openExceptionModal,
    selectedRow,
    openQueryDialog,
    category,
    date,
    consolidatedList,
    queryData,
    openThreadDialog,
    conversation,
    tripName,
    tripFromDate,
    tripToDate,
    answerText,
    alert,
    currentSubmittedDuplicateVoucher,
    currentVouchers,
    comparisonResult,
    originalData,
    nextQueryData,
    nextConversation,
    currentTaskApprovedAmount,
    nextHasPendingParentQuery,
    hasPendingParentQuery,
    setOpenThreadDialog,
    setAnswerText,
    handleExpand,
    handleSendQuery,
    setOpenQueryDialog,
    handleRowSelectionChange,
    handleViewVoucher,
    handelLiquorIconClick,
    handleDuplicateVoucher,
    handleViewQueryVoucher,
    handleViewException,
    setOpenVoucherModal,
    setOpenExceptionModal,
    VoucherExpenseTableColumns,
    setConsolidatedList,
    setCurrentSubmittedDuplicateVoucher,
    setCurrentVouchers,
    fetchTrips,
    setAlert,
    handleRevokeQuery,
    selectedTripDto,
    setSelectedTripDto,
    handleSendApprover
  };
};
