import React, { useState, useCallback, useMemo } from "react";
import { Button, Stack } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { useTranslation } from "react-i18next";
import ApproveVoucherDialog from "../../../../../components/Dialog/ApproveVoucherDialog";
import RejectVoucherDialog from "../../../../../components/Dialog/RejectVoucherDialog";
import { PostWorkflowAction } from "../../../../../server/api/postWorkflowAction";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

interface ActionButtonsProps {
    onApprove?: (payload: any) => void;
    onReject?: (payload: any) => void;
    tripDto: any;
    fetchTrips?: () => Promise<void>;
}

const PerDMActionButton: React.FC<ActionButtonsProps> = ({ tripDto, fetchTrips }) => {
    const { t } = useTranslation();
    const [openApproveDialog, setOpenApproveDialog] = useState(false);
    const [openRejectedModal, setOpenRejectedModal] = useState(false);

    const [alert, setAlert] = useState({
        open: false,
        type: "success" as "success" | "error",
        message: "",
    });

    console.log("fetchTrips", typeof (fetchTrips))

    const pending = useMemo(() => {
        const date = tripDto.nonhotel?.[0]?.voucher_list?.[0]?.action_type == "S";
        return date;
    }, [tripDto.consolidation_list]);

    // 🔹 Helper to build payload
    const buildPayload = (workflowAction: "A" | "R", comments?: string) => {
        const consolidation = tripDto?.nonhotel?.[0];
        const voucher = consolidation?.voucher_list?.[0];

        if (!consolidation || !voucher) {
            return null;
        }

        return {
            consolidation_list: [
                {
                    consolidation_id: consolidation.consolidation_id,
                    claimed_amount: consolidation.claimed_amount,
                    eligibility_amount: consolidation.eligibility_amount,
                    approved_amount: consolidation.approved_amount ?? " ",
                    voucher_ids: [voucher?.voucher_id ?? null],
                },
            ],
            voucher_short_list: [
                {
                    ...voucher,
                    workflow_action: workflowAction,
                    workflow_comments: comments ?? "",
                },
            ],
        };
    };

    const handleApiCall = async (payload: any, actionType: "approve" | "reject") => {
        try {
            console.log(`${actionType}Payload`, payload);
            const response = await PostWorkflowAction(payload);
            console.log("response**", response);

            if (response.status === 200 && response.error === false) {
                setAlert({
                    open: true,
                    type: "success",
                    message:
                        actionType === "approve"
                            ? "Vouchers approved successfully!"
                            : "Vouchers rejected successfully!",
                });

                if (typeof fetchTrips === "function") {
                    await fetchTrips();
                }
            } else {
                setAlert({
                    open: true,
                    type: "error",
                    message: response?.message || "Something went wrong!",
                });
            }
        } catch (error: any) {
            console.error("API Error:", error);
            setAlert({
                open: true,
                type: "error",
                message: "Failed to process request!",
            });
        } finally {
            setOpenApproveDialog(false);
            setOpenRejectedModal(false);
        }
    };

    const handleApprove = useCallback(() => {
        const payload = buildPayload("A");
        if (payload) {
            setOpenApproveDialog(true);
        }
    }, [tripDto]);

    const handleReject = useCallback(() => {
        setOpenRejectedModal(true);
    }, []);

    return (
        <Stack direction="row" spacing={2} justifyContent="flex-end" alignItems="center">
            <Button
                variant="contained"
                color="success"
                onClick={handleApprove}
                disabled={!pending}
                startIcon={<CheckCircleOutlineIcon />}
                sx={{
                    textTransform: "none",
                    fontWeight: "bold",
                    px: 3,
                    "&:hover": { boxShadow: 4 },
                }}
            >
                {t("approverActionButtons.approve")}
            </Button>

            <Button
                variant="contained"
                color="error"
                onClick={handleReject}
                disabled={!pending}
                startIcon={<CancelOutlinedIcon />}
                sx={{
                    textTransform: "none",
                    fontWeight: "bold",
                    px: 3,
                    "&:hover": { boxShadow: 4 },
                }}
            >
                {t("approverActionButtons.reject")}
            </Button>

            {/* Reject Modal */}
            {openRejectedModal && (
                <RejectVoucherDialog
                    open={openRejectedModal}
                    onClose={() => setOpenRejectedModal(false)}
                    onReject={(reason: string) => {
                        const payload = buildPayload("R", reason);
                        if (payload) {
                            handleApiCall(payload, "reject");
                        }
                    }}
                //    title="Reject Voucher"
                />
            )}

            {/* Approve Modal */}
            {openApproveDialog && (
                <ApproveVoucherDialog
                    open={openApproveDialog}
                    onClose={() => setOpenApproveDialog(false)}
                    onApprove={() => {
                        const payload = buildPayload("A");
                        if (payload) {
                            handleApiCall(payload, "approve");
                        }
                    }}
                    title="Approve Voucher"
                    message="Are you sure you want to approve this voucher?"
                />
            )}

            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ ...alert, open: false })}
            />
        </Stack>
    );
};

export default PerDMActionButton;
