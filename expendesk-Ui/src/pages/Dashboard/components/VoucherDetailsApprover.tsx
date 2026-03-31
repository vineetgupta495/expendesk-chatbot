import { useState } from "react";
import { useTheme } from "@mui/material/styles";
import { Box, Paper } from "@mui/material";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import VoucherViewDialog from "../../../components/VoucherViewDialogWithRestrictions/VoucherViewDialog";
import { getVoucherTableColumns } from "../../../components/utis/VoucherTableColumns";
import { PostQueriesByTaskId } from "../../../server/api/postQueriesByTaskId";
import { PostApproverRevoke } from "../../../server/api/postApproverRevoke";
import { useTranslation } from "react-i18next";

interface VoucherDetailsApproverProps {
    data: any[];
    fromApproverSentBack: boolean;
    fetchVoucherApproverQueryData: () => Promise<void>;
}

const VoucherDetailsApprover: React.FC<VoucherDetailsApproverProps> = ({
    data,
    fromApproverSentBack,
    fetchVoucherApproverQueryData,
}) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const [selectedRow, setSelectedRow] = useState<any | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [answerText, setAnswerText] = useState("");
    const [tripName, setTripName] = useState<string | null>(null);
    const [queryTaskId, setQueryTaskId] = useState<string | null>(null);
    const [conversation, setConversation] = useState<any[]>([]);
    const [conversationPrev, setConversationPrev] = useState<any[]>([]);
    const [fromApprover, setFromApprover] = useState(false);
    const [alert, setAlert] = useState({
        open: false,
        type: "success" as "success" | "error",
        message: "",
    });

    console.log("Data in VoucherDetailsApprover:", data);

    const fetchQueries = async (task_id: Number, isPrev: Boolean) => {
        try {
            const payLoad = {
                task_id: task_id,
            };
            const response = await PostQueriesByTaskId(payLoad);
            console.log("response",response)
            if (response?.data) {
                if (isPrev) {
                    setConversationPrev(transformAndSortQueries(response.data));
                } else {
                    setConversation(transformAndSortQueries(response.data));
                }
            }
        } catch (error) {
            console.error("Error fetching queries:", error);
            handleAlert("error", "Failed to fetch queries");
        }
    };

    const handleViewClick = (row: any) => {
        const dataEntry = data.find((item) => item.voucher?.voucher_id === row.voucher_id);
        const enhancedRow = {
            ...row,
            current_task_approved_amount: dataEntry?.current_task_approved_amount || "0",
            current_task_id: dataEntry?.current_task_id || "0",
            current_task_old_approved_amount: dataEntry?.current_task_approved_amount || "0",
        };

        setSelectedRow(enhancedRow);
        setDialogOpen(true);

        fetchQueries(row.task_id, false);
        fetchQueries(row.current_task_id, true);

        handleQueryInfoClick(
            row.query_text,
            row.query_by,
            row.trip_name,
            row.query_id,
            row.query_on,
            row.task_id,
            row.answer
        );
    };

    const handleQueryInfoClick = (
        _text: string,
        _by: string,
        trip: string,
        _query_id: string,
        _query_on: string | null = null,
        task_id: string | null = null,
        answer: string = ""
    ) => {
        setFromApprover(true);
        setTripName(trip);
        setQueryTaskId(task_id);
        setAnswerText(answer);

        const thread =
            data
                ?.find((task: any) => `${task.task_id}` === `${task_id}`)
                ?.queries.map((q: any) => ({
                    query_id: q.query_id,
                    task_id: task_id,
                    query_text: q.query_text,
                    query_response: q.query_response,
                    query_by: q.query_by,
                    query_on: q.query_on,
                })) || [];
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedRow(null);
        setFromApprover(false);
        setConversation([]);
        setConversationPrev([]);
        setAnswerText("");
        setTripName(null);
        setQueryTaskId(null);
    };

    const handleSendReply = async () => {
        const lastUnanswered = [...conversation]
            .reverse()
            .find((q) => !q.query_response?.trim());
        const queryId = lastUnanswered?.query_id;

        if (!queryId || !answerText.trim()) return;

        const payload = {
            query_id: parseInt(queryId, 10),
            query_response: answerText.trim(),
            task_id: queryTaskId ? parseInt(queryTaskId, 10) : null,
        };

        try {
            // Add your API call here if needed
        } catch (err) {
            console.error("Reply submission error:", err);
            handleAlert("error", "Something went wrong while submitting reply.");
        }
    };

    const handleCloseQueryDialog = () => {
        setConversation([]);
        setAnswerText("");
        setTripName(null);
        setQueryTaskId(null);
    };

    const handleAlert = (type: "success" | "error", message: string) => {
        setAlert({ open: true, type, message });
    };

    const handleRevertQuery = (row: any) => {
        console.log("Reverting query for:", row);

        let payload;

        if (row.invoice_type !== "Hotel") {
            payload = {
                query_id: row.query_id,
                task_ids: [row.current_task_id],
            };
        } else {
            const taskIds = row.service_breakage?.map((service: { task_id: any }) => service.task_id) || [];

            payload = {
                query_id: row.query_id,
                task_ids: taskIds,
            };
        }

        console.log("Payload for reverting query for approver:", payload);

        PostApproverRevoke(payload)
            .then((response) => {
                console.log("Revert successful:", response);
                handleAlert("success", "Query reverted successfully.");
                fetchVoucherApproverQueryData();
            })
            .catch((error) => {
                console.error("Revert failed:", error);
                handleAlert("error", "Failed to revert query.");
            });
    };

    const columns = getVoucherTableColumns(t, theme, handleViewClick, handleRevertQuery);

    function formatDate(dateInput: string) {
        const date = new Date(dateInput);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    const safeData = Array.isArray(data) ? data : [];
    const rows = (() => {
        const allRows = safeData
            .filter((q: any) => q.voucher && typeof q.voucher === "object")
            .map((q: any) => {
                const voucher = q.voucher;
                const voucherDetailId = q.food_voucher_detail_id || q.hotel_voucher_detail_id;

                return {
                    ...(voucher || {}),
                    id: voucher?.voucher_id ?? `query-${q.query_id}`,
                    voucher_id: voucher?.voucher_id ?? null,
                    invoice_no: voucher?.invoice_no ?? "",
                    voucher_date: voucher?.voucher_date
                        ? (() => {
                              const date = new Date(voucher.voucher_date);
                              const day = String(date.getDate()).padStart(2, "0");
                              const month = String(date.getMonth() + 1).padStart(2, "0");
                              const year = date.getFullYear();
                              return `${day}/${month}/${year}`;
                          })()
                        : null,
                    invoice_type: voucher?.invoice_type ?? null,
                    trip_name: voucher?.trip_name ?? "",
                    query_by: q.query_by,
                    query_text: q.query_text,
                    query_id: q.query_id,
                    query_on: q.created_on ? formatDate(q.created_on) : null,
                    task_id: voucher.task_id,
                    has_liquor: Array.isArray(voucher?.liquor_items) && voucher.liquor_items.length > 0,
                    answer: q.query_response ?? "",
                    voucher_detail_id: voucherDetailId,
                    is_parent: q.is_parent ?? false,
                    current_task_status: q.current_task_status,
                    current_task_id: q.current_task_id,
                };
            });

        const uniqueRows = allRows.filter(
            (row: any, index: number, self: any[]) =>
                row.voucher_id === null || index === self.findIndex((r) => r.voucher_id === row.voucher_id)
        );

        return uniqueRows;
    })();

    console.log("Rows:", rows);

    const transformAndSortQueries = (data: any[]): any[] => {
        return data
            .flatMap((task: any) =>
                (task.queries as any[]).map((query: any) => ({
                    query_id: query.query_id,
                    task_id: task.task_id,
                    query_text: query.query_text,
                    query_response: query.query_response,
                    query_by: query.query_by,
                    query_on: query.query_on,
                    response_by: query.response_by,
                    response_on: query.response_on,
                    has_pending_parent_query: query.has_pending_parent_query ?? false
                }))
            )
            .sort((a, b) => a.query_id - b.query_id);
    };

    return (
        <Box px={2} py={1}>
            <Paper
                elevation={3}
                sx={{
                    width: "100%",
                    borderRadius: 3,
                    overflow: "hidden",
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                }}
            >
                <DataGridTable
                    rows={rows}
                    columns={columns}
                    checkboxSelection
                    sx={{
                        "& .MuiDataGrid-columnHeaders": {
                            backgroundColor: "#f5f5f5",
                            color: theme.palette.primary.dark,
                            fontWeight: "bold",
                        },
                        "& .MuiDataGrid-cell": {
                            fontSize: "14px",
                            borderBottom: "1px solid #e0e0e0",
                        },
                        "& .MuiDataGrid-row:hover": {
                            backgroundColor: "#fafafa",
                        },
                        "& .MuiDataGrid-columnHeaderTitle": {
                            fontWeight: "bold",
                        },
                    }}
                />
            </Paper>

            {selectedRow && (
                <VoucherViewDialog
                    open={dialogOpen}
                    fromApproverSentBack={fromApproverSentBack}
                    onClose={handleCloseDialog}
                    data={selectedRow}
                    onAlert={handleAlert}
                    onDeleteSuccess={() => {
                        handleAlert("success", "Voucher deleted successfully.");
                        handleCloseDialog();
                    }}
                    showDeleteButton={false}
                    queries={conversation}
                    queriesPrev={conversationPrev}
                    tripName={tripName ?? ""}
                    answer={answerText}
                    onAnswerChange={setAnswerText}
                    onSend={handleSendReply}
                    fromApprover={fromApprover}
                    onResubmitSuccess={async () => {
                        // Refresh data first
                        await fetchVoucherApproverQueryData();
                        
                        // Clear all states to prevent stale data
                        setSelectedRow(null);
                        setConversation([]);
                        setConversationPrev([]);
                        setAnswerText("");
                        setTripName(null);
                        setQueryTaskId(null);
                        setFromApprover(false);
                        
                        // Close dialog
                        setDialogOpen(false);
                    }}
                />
            )}
        </Box>
    );
};

export default VoucherDetailsApprover;