// import { useState, useCallback } from "react";
// import {
//   prepareConsolidationForWorkflow,
//   prepareVoucherForWorkflow,
// } from "../../../../../components/utis/prepareVoucherForApproval";
// import { PostWorkflowAction } from "../../../../../server/api/postWorkflowAction";

// interface UseTripCardLogicProps {
//   tripDto: any;
//   // fetchTrips?: () => void;
//   fetchTrips?: () => Promise<void>;
//   setOpenVoucherModal?: (open: boolean) => void;
//   onRowUpdate?: (row: any) => void;
// }

// export const useTripCardLogic = ({
//   tripDto,
//   fetchTrips,
//   setOpenVoucherModal,
//   onRowUpdate
// }: UseTripCardLogicProps) => {
//   const [selectedIdsMap, setSelectedIdsMap] = useState<Record<string, number[]>>({});
//   const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);
//   const [openApproveDialog, setOpenApproveDialog] = useState(false);
//   const [approveSource, setApproveSource] = useState<"trip" | "consolidated" | null>(null);
//   const [approveData, setApproveData] = useState<any>(null);
//   const [openRejectedModal, setOpenRejectedModal] = useState(false);
//   const [rejectSource, setRejectSource] = useState<"trip" | "consolidated" | null>(null);
//   const [rejectData, setRejectData] = useState<any>(null);
//   const [loading, setLoading] = useState(false);
//   const [alert, setAlert] = useState({
//     open: false,
//     type: "success" as "success" | "error",
//     message: "",
//   });

//   const handleRowClick = useCallback((params: any) => {
//     setSelectedVoucher(params.row);
//     onRowUpdate?.(params.row);
//   }, [onRowUpdate]);

//   const handleSelectionChange = useCallback((selectionModel: any) => {
//     console.log("selectionModel",selectionModel)
//     if (selectionModel?.ids && selectionModel.ids instanceof Set) {
//       const idsArray = Array.from(selectionModel.ids) as (string | number)[];
//       const groupedMap: Record<string, number[]> = {};

//       idsArray.forEach((compositeId) => {
//         const idString = compositeId.toString();
//         const [consolidationId, voucherId] = idString.split("-");

//         if (!groupedMap[consolidationId]) {
//           groupedMap[consolidationId] = [];
//         }
//         groupedMap[consolidationId].push(Number(voucherId));
//       });

//       setSelectedIdsMap(groupedMap);
//     } else {
//       setSelectedIdsMap({});
//     }
//   }, []);

//   const handleApprove = useCallback(() => {
//     const selectedVoucherIds = Object.values(selectedIdsMap).flat();

//     console.log("selectedVoucherIds",selectedVoucherIds)

//     if (!selectedVoucherIds.length) {
//       setAlert({
//         open: true,
//         type: "error",
//         message: "No vouchers selected!",
//       });
//       return;
//     }
//     setApproveSource("trip");
//     setApproveData({ selectedIdsMap });
//     setOpenApproveDialog(true);
//   }, [selectedIdsMap]);

//   const handleReject = useCallback(() => {
//     const selectedVoucherIds = Object.values(selectedIdsMap).flat();

//     if (!selectedVoucherIds.length) {
//       setAlert({
//         open: true,
//         type: "error",
//         message: "No vouchers selected to reject!",
//       });
//       return;
//     }

//     setRejectSource("trip");
//     setRejectData({ selectedIdsMap });
//     setOpenRejectedModal(true);
//   }, [selectedIdsMap]);

//   const handleApproveSubmit = useCallback(async (context?: {
//     source?: "trip" | "consolidated";
//     data?: any;
//   }) => {
//     if (!context?.data?.selectedIdsMap) return;

//     const selectedMap = context.data.selectedIdsMap;
//     const selectedVoucherIds = Object.values(selectedMap).flat();

//     if (!selectedVoucherIds.length) {
//       setAlert({
//         open: true,
//         type: "error",
//         message: "No vouchers selected!",
//       });
//       return;
//     }

//     setLoading(true);

//     let consolidationList: any[] = [];
//     let voucher_short_list: any[] = [];

//     try {
//       for (const [cid, selectedVoucherIdsForGroupRaw] of Object.entries(selectedMap)) {
//         const selectedVoucherIdsForGroup = selectedVoucherIdsForGroupRaw as number[];
//         const consolidatedGroup = tripDto.consolidation_list.find(
//           (item: any) => item.consolidation_id?.toString() === cid
//         );

//         if (!consolidatedGroup || !Array.isArray(consolidatedGroup.voucher_list)) {
//           continue;
//         }

//         const matchingVouchers = consolidatedGroup.voucher_list.filter(
//           (voucher: any) => selectedVoucherIdsForGroup.includes(voucher.voucher_id)
//         );

//         if (matchingVouchers.length === 0) continue;

//         const { voucher_list, date, ...rest } = consolidatedGroup;

//         const enrichedConsolidated = {
//           ...rest,
//           id: consolidatedGroup.consolidation_id,
//           expenses: matchingVouchers,
//         };

//         consolidationList.push(prepareConsolidationForWorkflow(enrichedConsolidated));

//         for (const voucher of matchingVouchers) {
//           const voucherItem = prepareVoucherForWorkflow(voucher, "A", "");
//           voucher_short_list.push(voucherItem);
//         }
//       }

//       if (consolidationList.length === 0 || voucher_short_list.length === 0) {
//         setAlert({
//           open: true,
//           type: "error",
//           message: "No matching vouchers found for selected IDs!",
//         });
//         return;
//       }

//       const approvePayload = {
//         consolidation_list: consolidationList,
//         voucher_short_list,
//       };

//       console.log("approvePayload",approvePayload);
//       const response = await PostWorkflowAction(approvePayload);
//       console.log("response**", response)
//       const resData = response?.data || response;

//       if (response.status == 200 && response.error == false) {
//         console.log("88")
//         setAlert({
//           open: true,
//           type: "success",
//           message: "Vouchers approved successfully!",
//         });

//         if (typeof fetchTrips === "function") {
//           await fetchTrips();
//         }

//         setSelectedIdsMap({});

//         setTimeout(() => {
//           setOpenApproveDialog(false);
//           if (setOpenVoucherModal) setOpenVoucherModal(false);
//         }, 100);
//       } else {
//         setAlert({
//           open: true,
//           type: "error",
//           message: resData?.message || "Approval failed!",
//         });
//       }
//     } catch (error: any) {
//       setAlert({
//         open: true,
//         type: "error",
//         message: error?.response?.data?.message || error?.message || "Something went wrong!",
//       });
//     } finally {
//       setLoading(false);
//     }
//   }, [tripDto.consolidation_list, fetchTrips, setOpenVoucherModal]);

//   const handleRejectSubmit = useCallback(async (
//     reason: string,
//     context?: { source?: "trip" | "consolidated"; data?: any }
//   ) => {
//     if (!context?.data?.selectedIdsMap) return;

//     const selectedMap = context.data.selectedIdsMap;
//     setLoading(true);
//     let consolidationList: any[] = [];
//     let voucher_short_list: any[] = [];

//     try {
//       for (const consolidatedGroup of tripDto.consolidation_list) {
//         const cid = consolidatedGroup.consolidation_id?.toString();
//         const selectedInThisGroup = selectedMap[cid];

//         if (!selectedInThisGroup?.length) continue;

//         const matchingVouchers = consolidatedGroup.voucher_list.filter(
//           (voucher: any) => selectedInThisGroup.includes(voucher.voucher_id)
//         );

//         if (matchingVouchers.length > 0) {
//           const { voucher_list, date, ...rest } = consolidatedGroup;
//           const enrichedConsolidated = {
//             ...rest,
//             id: consolidatedGroup.consolidation_id,
//             expenses: matchingVouchers,
//           };

//           consolidationList.push(prepareConsolidationForWorkflow(enrichedConsolidated));

//           for (const voucher of matchingVouchers) {
//             const voucherItem = prepareVoucherForWorkflow(voucher, "R", reason);
//             voucher_short_list.push(voucherItem);
//           }
//         }
//       }

//       if (!voucher_short_list.length || !consolidationList.length) {
//         setAlert({
//           open: true,
//           type: "error",
//           message: "No matching vouchers found for rejection!",
//         });
//         return;
//       }

//       const rejectPayload = {
//         consolidation_list: consolidationList,
//         voucher_short_list,
//       };

//       const response = await PostWorkflowAction(rejectPayload);
//       const resData = response?.data || response;

//       if (resData.voucher_short_list?.length > 0) {
//         setAlert({
//           open: true,
//           type: "success",
//           message: "Vouchers rejected successfully!",
//         });

//         if (typeof fetchTrips === "function") {
//           await fetchTrips();
//         }

//         setSelectedIdsMap({});
//       } else {
//         setAlert({
//           open: true,
//           type: "error",
//           message: resData?.message || "Rejection failed!",
//         });
//       }
//     } catch (error: any) {
//       setAlert({
//         open: true,
//         type: "error",
//         message: error?.response?.data?.message || error?.message || "Something went wrong!",
//       });
//     } finally {
//       setLoading(false);
//       setOpenRejectedModal(false);
//     }
//   }, [tripDto.consolidation_list, fetchTrips]);

//   console.log("selectedIdsMap",selectedIdsMap)

//   return {
//     // State
//     selectedIdsMap,
//     selectedVoucher,
//     openApproveDialog,
//     approveSource,
//     approveData,
//     openRejectedModal,
//     rejectSource,
//     rejectData,
//     loading,
//     alert,
    
//     // Handlers
//     handleRowClick,
//     handleSelectionChange,
//     handleApprove,
//     handleReject,
//     handleApproveSubmit,
//     handleRejectSubmit,
//     setOpenApproveDialog,
//     setOpenRejectedModal,
//     setAlert,
//   };
// };
import { useState, useCallback } from "react";
import {
  prepareConsolidationForWorkflow,
  prepareVoucherForWorkflow,
} from "../../../../../components/utis/prepareVoucherForApproval";
import { PostWorkflowAction } from "../../../../../server/api/postWorkflowAction";

interface UseTripCardLogicProps {
  tripDto: any;
  fetchTrips?: () => Promise<void>;
  setOpenVoucherModal?: (open: boolean) => void;
  onRowUpdate?: (row: any) => void;
}

export const useTripCardLogic = ({
  tripDto,
  fetchTrips,
  setOpenVoucherModal,
  onRowUpdate,
}: UseTripCardLogicProps) => {
  const [selectedIdsMap, setSelectedIdsMap] = useState<Record<string, number[]>>({});
  const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [approveSource, setApproveSource] = useState<"trip" | "consolidated" | null>(null);
  const [approveData, setApproveData] = useState<any>(null);
  const [openRejectedModal, setOpenRejectedModal] = useState(false);
  const [rejectSource, setRejectSource] = useState<"trip" | "consolidated" | null>(null);
  const [rejectData, setRejectData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // Shared helpers
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Builds consolidation_list + voucher_short_list from a selectedMap
   * (Record<consolidationId, voucherIds[]>) and an action type ("A" | "R").
   * Reused by both single and bulk flows.
   */
  const buildPayload = useCallback(
    (selectedMap: Record<string, number[]>, action: "A" | "R", reason = "") => {
      const consolidationList: any[] = [];
      const voucher_short_list: any[] = [];

      for (const [cid, selectedVoucherIds] of Object.entries(selectedMap)) {
        const consolidatedGroup = tripDto.consolidation_list.find(
          (item: any) => item.consolidation_id?.toString() === cid
        );

        if (!consolidatedGroup || !Array.isArray(consolidatedGroup.voucher_list)) continue;

        const matchingVouchers = consolidatedGroup.voucher_list.filter((v: any) =>
          (selectedVoucherIds as number[]).includes(v.voucher_id)
        );

        if (!matchingVouchers.length) continue;

        const { voucher_list, date, ...rest } = consolidatedGroup;
        consolidationList.push(
          prepareConsolidationForWorkflow({
            ...rest,
            id: consolidatedGroup.consolidation_id,
            expenses: matchingVouchers,
          })
        );

        for (const voucher of matchingVouchers) {
          voucher_short_list.push(prepareVoucherForWorkflow(voucher, action, reason));
        }
      }

      return { consolidationList, voucher_short_list };
    },
    [tripDto.consolidation_list]
  );

  /**
   * Builds a selectedMap that contains ALL eligible vouchers for the given
   * consolidation IDs. Used by bulk approve/reject.
   */
  const buildSelectedMapFromConsolidationIds = useCallback(
    (consolidationIds: number[]): Record<string, number[]> => {
      const map: Record<string, number[]> = {};

      for (const cid of consolidationIds) {
        const group = tripDto.consolidation_list.find(
          (item: any) => item.consolidation_id === cid
        );
        if (!group || !Array.isArray(group.voucher_list)) continue;

        const eligibleIds = group.voucher_list
          .filter((v: any) => {
            const { is_hotel, action_type, voucher_expense_status } = v;
            if (voucher_expense_status === "Q" || action_type === "X") return false;
            return !is_hotel && ["S", "Q"].includes(action_type);
          })
          .map((v: any) => v.voucher_id);

        if (eligibleIds.length) {
          map[cid.toString()] = eligibleIds;
        }
      }

      return map;
    },
    [tripDto.consolidation_list]
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // Row / selection handlers
  // ─────────────────────────────────────────────────────────────────────────────

  const handleRowClick = useCallback(
    (params: any) => {
      setSelectedVoucher(params.row);
      onRowUpdate?.(params.row);
    },
    [onRowUpdate]
  );

  const handleSelectionChange = useCallback((selectionModel: any) => {
    if (selectionModel?.ids && selectionModel.ids instanceof Set) {
      const idsArray = Array.from(selectionModel.ids) as (string | number)[];
      const groupedMap: Record<string, number[]> = {};

      idsArray.forEach((compositeId) => {
        const idString = compositeId.toString();
        const [consolidationId, voucherId] = idString.split("-");
        if (!groupedMap[consolidationId]) groupedMap[consolidationId] = [];
        groupedMap[consolidationId].push(Number(voucherId));
      });

      setSelectedIdsMap(groupedMap);
    } else {
      setSelectedIdsMap({});
    }
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // Single-consolidation approve / reject (existing flow, unchanged)
  // ─────────────────────────────────────────────────────────────────────────────

  const handleApprove = useCallback(() => {
    const selectedVoucherIds = Object.values(selectedIdsMap).flat();
    if (!selectedVoucherIds.length) {
      setAlert({ open: true, type: "error", message: "No vouchers selected!" });
      return;
    }
    setApproveSource("trip");
    setApproveData({ selectedIdsMap });
    setOpenApproveDialog(true);
  }, [selectedIdsMap]);

  const handleReject = useCallback(() => {
    const selectedVoucherIds = Object.values(selectedIdsMap).flat();
    if (!selectedVoucherIds.length) {
      setAlert({ open: true, type: "error", message: "No vouchers selected to reject!" });
      return;
    }
    setRejectSource("trip");
    setRejectData({ selectedIdsMap });
    setOpenRejectedModal(true);
  }, [selectedIdsMap]);

  const handleApproveSubmit = useCallback(
    async (context?: { source?: "trip" | "consolidated"; data?: any }) => {
      if (!context?.data?.selectedIdsMap) return;

      const { consolidationList, voucher_short_list } = buildPayload(
        context.data.selectedIdsMap,
        "A"
      );

      if (!consolidationList.length || !voucher_short_list.length) {
        setAlert({ open: true, type: "error", message: "No matching vouchers found for selected IDs!" });
        return;
      }

      setLoading(true);
      try {
        const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });

        if (response.status === 200 && response.error === false) {
          setAlert({ open: true, type: "success", message: "Vouchers approved successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          setSelectedIdsMap({});
          setTimeout(() => {
            setOpenApproveDialog(false);
            setOpenVoucherModal?.(false);
          }, 100);
        } else {
          setAlert({ open: true, type: "error", message: response?.data?.message || "Approval failed!" });
        }
      } catch (error: any) {
        setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
      } finally {
        setLoading(false);
      }
    },
    [buildPayload, fetchTrips, setOpenVoucherModal]
  );

  const handleRejectSubmit = useCallback(
    async (reason: string, context?: { source?: "trip" | "consolidated"; data?: any }) => {
      if (!context?.data?.selectedIdsMap) return;

      const { consolidationList, voucher_short_list } = buildPayload(
        context.data.selectedIdsMap,
        "R",
        reason
      );

      if (!consolidationList.length || !voucher_short_list.length) {
        setAlert({ open: true, type: "error", message: "No matching vouchers found for rejection!" });
        return;
      }

      setLoading(true);
      try {
        const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });
        const resData = response?.data || response;

        if (resData.voucher_short_list?.length > 0) {
          setAlert({ open: true, type: "success", message: "Vouchers rejected successfully!" });
          if (typeof fetchTrips === "function") await fetchTrips();
          setSelectedIdsMap({});
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Rejection failed!" });
        }
      } catch (error: any) {
        setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
      } finally {
        setLoading(false);
        setOpenRejectedModal(false);
      }
    },
    [buildPayload, fetchTrips]
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // Bulk approve / reject  ← NEW
  // Same API payload, but auto-selects ALL eligible vouchers across the given
  // consolidation IDs instead of reading from selectedIdsMap.
  // ─────────────────────────────────────────────────────────────────────────────

  const handleBulkApprove = useCallback(
    async (consolidationIds: number[]) => {
      const selectedMap = buildSelectedMapFromConsolidationIds(consolidationIds);

      if (!Object.keys(selectedMap).length) {
        setAlert({ open: true, type: "error", message: "No eligible vouchers found in selected consolidations!" });
        return;
      }

      const { consolidationList, voucher_short_list } = buildPayload(selectedMap, "A");

      if (!consolidationList.length || !voucher_short_list.length) {
        setAlert({ open: true, type: "error", message: "No matching vouchers found!" });
        return;
      }

      setLoading(true);
      try {
        const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });

        if (response.status === 200 && response.error === false) {
          setAlert({ open: true, type: "success", message: `Bulk approved ${voucher_short_list.length} voucher(s) successfully!` });
          if (typeof fetchTrips === "function") await fetchTrips();
          setSelectedIdsMap({});
        } else {
          setAlert({ open: true, type: "error", message: response?.data?.message || "Bulk approval failed!" });
        }
      } catch (error: any) {
        setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
      } finally {
        setLoading(false);
      }
    },
    [buildSelectedMapFromConsolidationIds, buildPayload, fetchTrips]
  );

  const handleBulkReject = useCallback(
    async (consolidationIds: number[], reason: string) => {
      const selectedMap = buildSelectedMapFromConsolidationIds(consolidationIds);

      if (!Object.keys(selectedMap).length) {
        setAlert({ open: true, type: "error", message: "No eligible vouchers found in selected consolidations!" });
        return;
      }

      const { consolidationList, voucher_short_list } = buildPayload(selectedMap, "R", reason);

      if (!consolidationList.length || !voucher_short_list.length) {
        setAlert({ open: true, type: "error", message: "No matching vouchers found!" });
        return;
      }

      setLoading(true);
      try {
        const response = await PostWorkflowAction({ consolidation_list: consolidationList, voucher_short_list });
        const resData = response?.data || response;

        if (resData.voucher_short_list?.length > 0) {
          setAlert({ open: true, type: "success", message: `Bulk rejected ${voucher_short_list.length} voucher(s) successfully!` });
          if (typeof fetchTrips === "function") await fetchTrips();
          setSelectedIdsMap({});
        } else {
          setAlert({ open: true, type: "error", message: resData?.message || "Bulk rejection failed!" });
        }
      } catch (error: any) {
        setAlert({ open: true, type: "error", message: error?.response?.data?.message || error?.message || "Something went wrong!" });
      } finally {
        setLoading(false);
      }
    },
    [buildSelectedMapFromConsolidationIds, buildPayload, fetchTrips]
  );

  return {
    // State
    selectedIdsMap,
    selectedVoucher,
    openApproveDialog,
    approveSource,
    approveData,
    openRejectedModal,
    rejectSource,
    rejectData,
    loading,
    alert,

    // Handlers
    handleRowClick,
    handleSelectionChange,
    handleApprove,
    handleReject,
    handleApproveSubmit,
    handleRejectSubmit,
    handleBulkApprove,   // ← new
    handleBulkReject,    // ← new
    setOpenApproveDialog,
    setOpenRejectedModal,
    setAlert,
  };
};