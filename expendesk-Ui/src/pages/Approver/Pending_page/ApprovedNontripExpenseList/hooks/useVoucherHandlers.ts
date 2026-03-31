import { useState } from "react";

interface VoucherApprovalProps {
    consolidation: any;
    fetchInvoiceGroups?: () => void | Promise<any>;
    prepareConsolidationForWorkflow?: (consolidated: any) => any;
    prepareVoucherForWorkflow?: (voucher: any, action: any, reason: string) => any;
    PostWorkflowAction?: (payload: any) => Promise<any>;
    filteredRows: any[];
    setOpenVoucherModal?: (open: boolean) => void;
}

const useVoucherApproval = ({
    consolidation,
    fetchInvoiceGroups,
    prepareConsolidationForWorkflow,
    prepareVoucherForWorkflow,
    PostWorkflowAction,
    filteredRows,
    setOpenVoucherModal,
}: VoucherApprovalProps) => {
    const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);

    const [alert, setAlert] = useState({
        open: false,
        type: "success" as "success" | "error",
        message: "",
    });
    const [selectedIdsMap, setSelectedIdsMap] = useState<Record<string, number[]>>({});
    const [openApproveDialog, setOpenApproveDialog] = useState(false);
    const [openRejectedModal, setOpenRejectedModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [approveData, setApproveData] = useState<any>(null);
    const [rejectData, setRejectData] = useState<any>(null);

    const handleApprove = () => {
        const selectedVoucherIds = Object.values(selectedIdsMap).flat();
        if (!selectedVoucherIds.length) {
            setAlert({ open: true, type: "error", message: "No vouchers selected!" });
            return;
        }
        setApproveData({ selectedIdsMap });
        setOpenApproveDialog(true);
    };

    const handleReject = () => {
        const selectedVoucherIds = Object.values(selectedIdsMap).flat();
        if (!selectedVoucherIds.length) {
            setAlert({ open: true, type: "error", message: "No vouchers selected to reject!" });
            return;
        }
        setRejectData({ selectedIdsMap });
        setOpenRejectedModal(true);
    };

    const handleApproveSubmit = async () => {
        if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
            setAlert({ open: true, type: "error", message: "No vouchers selected!" });
            return;
        }

        setLoading(true);
        let consolidationList: any[] = [];
        let voucher_short_list: any[] = [];

        try {
            const consolidationListData = Array.isArray(consolidation)
                ? consolidation
                : consolidation ? [consolidation] : [];

            for (const group of consolidationListData) {
                const vouchers = group.voucher_list || [];
                const matchingVouchers = vouchers.filter((voucher: any) =>
                    selectedIds.includes(voucher.voucher_id)
                );
                if (matchingVouchers.length === 0) continue;

                const { voucher_list, date, ...rest } = group;
                const enrichedConsolidated = { ...rest, id: group.consolidation_id, expenses: matchingVouchers };
                consolidationList.push(prepareConsolidationForWorkflow?.(enrichedConsolidated));

                for (const voucher of matchingVouchers) {
                    voucher_short_list.push(prepareVoucherForWorkflow?.(voucher, "A", ""));
                }
            }

            if (consolidationList.length === 0 || voucher_short_list.length === 0) {
                setAlert({ open: true, type: "error", message: "No matching vouchers found for selected IDs!" });
                return;
            }

            const response = await PostWorkflowAction?.({ consolidation_list: consolidationList, voucher_short_list });
            const resData = response?.data || response;

            if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
                setAlert({ open: true, type: "success", message: "Vouchers approved successfully!" });
                await fetchInvoiceGroups?.();
                setSelectedIds([]);
                setTimeout(() => {
                    setOpenApproveDialog(false);
                    setOpenVoucherModal?.(false);
                }, 100);
            } else {
                setAlert({ open: true, type: "error", message: resData?.message || "Approval failed!" });
            }
        } catch (error: any) {
            console.error("Approval Error:", error);
            setAlert({
                open: true, type: "error",
                message: error?.response?.data?.message || error?.message || "Something went wrong!",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleRejectSubmit = async (reason: string, context?: { data?: any }) => {
        if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
            setAlert({ open: true, type: "error", message: "No vouchers selected!" });
            return;
        }

        setLoading(true);
        let consolidationList: any[] = [];
        let voucher_short_list: any[] = [];

        try {
            const consolidationListData = Array.isArray(consolidation)
                ? consolidation
                : consolidation ? [consolidation] : [];

            for (const group of consolidationListData) {
                const vouchers = group.voucher_list || [];
                const matchingVouchers = vouchers.filter((voucher: any) =>
                    selectedIds.includes(voucher.voucher_id)
                );
                if (matchingVouchers.length === 0) continue;

                const { voucher_list, date, ...rest } = group;
                const enrichedConsolidated = { ...rest, id: group.consolidation_id, expenses: matchingVouchers };
                consolidationList.push(prepareConsolidationForWorkflow?.(enrichedConsolidated));

                for (const voucher of matchingVouchers) {
                    voucher_short_list.push(prepareVoucherForWorkflow?.(voucher, "R", reason));
                }
            }

            if (consolidationList.length === 0 || voucher_short_list.length === 0) {
                setAlert({ open: true, type: "error", message: "No matching vouchers found for rejection!" });
                return;
            }

            const response = await PostWorkflowAction?.({ consolidation_list: consolidationList, voucher_short_list });
            const resData = response?.data || response;

            if (Array.isArray(resData.voucher_short_list) && resData.voucher_short_list.length > 0) {
                setAlert({ open: true, type: "success", message: "Vouchers rejected successfully!" });
                await fetchInvoiceGroups?.();
                setSelectedIds([]);
            } else {
                setAlert({ open: true, type: "error", message: resData?.message || "Rejection failed!" });
            }
        } catch (error: any) {
            console.error("Rejection Submit Error:", error);
            setAlert({
                open: true, type: "error",
                message: error?.response?.data?.message || error?.message || "Something went wrong!",
            });
        } finally {
            setLoading(false);
            setOpenRejectedModal(false);
        }
    };

    const handleSelectionChange = (selectionModel: any) => {
        if (selectionModel && selectionModel.ids && selectionModel.ids instanceof Set) {
            const selected = Array.from(selectionModel.ids) as (string | number)[];
            setSelectedIds(selected);
            const map: Record<string, number[]> = {};
            for (const row of filteredRows) {
                if (selected.includes(row.voucher_id)) {
                    const cid = row.consolidation_id?.toString() || "default";
                    if (!map[cid]) map[cid] = [];
                    map[cid].push(row.voucher_id);
                }
            }
            setSelectedIdsMap(map);
        } else {
            console.error("Unexpected selection model format:", selectionModel);
            setSelectedIds([]);
            setSelectedIdsMap({});
        }
    };

    return {
        selectedIds,
        selectedIdsMap,
        alert,
        loading,
        openApproveDialog,
        openRejectedModal,
        approveData,
        rejectData,
        setAlert,
        setOpenApproveDialog,
        setOpenRejectedModal,
        handleApprove,
        handleReject,
        handleApproveSubmit,
        handleRejectSubmit,
        handleSelectionChange,
    };
};

export default useVoucherApproval;