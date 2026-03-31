import { useState, useEffect, useRef } from "react";
import { useTheme } from "@mui/material/styles";
import { Box, Paper } from "@mui/material";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { getVoucherTableColumns } from "../../../components/utis/VoucherTableColumns";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import QueryViewer from "./QueryViewer";
import CustomAlert from "../../../components/Alert/CustomAlert";
import VoucherViewDialog from "../../../components/VoucherViewDialogWithRestrictions/VoucherViewDialog";
import { PostQueriesByTaskId } from "../../../server/api/postQueriesByTaskId";
import { useTranslation } from "react-i18next";
import { authService } from "../../../services/api";
import { PostTripSummary } from "../../../server/api/postTripSummary";
import { PostVoucherSummary } from "../../../server/api/postVoucherSummary";

const VoucherDetails = ({
  data,
  fromSentBack,
  fetchVoucherQueryData,
  isQueryFetchComplete,
}: any) => {
  const theme = useTheme();
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [tripName, setTripName] = useState<string | null>(null);
  const [queryTaskId, setQueryTaskId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<any[]>([]);
  const [fromSubmitter, setFromSubmitter] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });
  const { t } = useTranslation();
  const previousDataRef = useRef<string>("");

  const fetchQueries = async (task_id: Number) => {
    try {
      const payLoad = {
        task_id: task_id,
      };
      const response = await PostQueriesByTaskId(payLoad);
      if (response?.data) {
        setConversation(transformAndSortQueries(response.data));
      }
    } catch (error) {
      console.error("Error fetching queries:", error);
      handleAlert("error", "Failed to fetch queries");
    }
  };

  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDateToYMD = (date: Date): string => {
    return date.toLocaleDateString("en-CA"); // YYYY-MM-DD
  };

  const handleViewClick = (row: any) => {
    console.log("View clicked for voucher:", row.voucher_id);
    setSelectedRow(row);
    setDialogOpen(true);

    fetchQueries(row.task_id);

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
    setFromSubmitter(true);
    setTripName(trip);
    setQueryTaskId(task_id);
    setAnswerText(answer);

    const thread =
      data
        ?.find((task: any) => `${task.task_id}` === `${task_id}`)
        ?.queries.map((q: any) => ({
          query_id: q.query_id,
          query_text: q.query_text,
          query_response: q.query_response,
          query_by: q.query_by,
          query_on: q.query_on,
        })) || [];
  };

  const handleCloseDialog = () => {
    console.log("Closing inner dialog");
    setDialogOpen(false);
    setSelectedRow(null);
    setFromSubmitter(false);
    setConversation([]);
    setAnswerText("");
    setTripName(null);
    setQueryTaskId(null);
  };

  const handleSendReply = async () => {
    try {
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

      const employeeId = parseInt(authService.getEmployeeId() || "0", 10);

      const trippayload = {
        is_trip: "Y",
        employee_id: employeeId,
        assigned_by_employee_id: 0,
        from_date: null,
        to_date: null,
      };

      const voucherpayload = {
        is_trip: "N",
        employee_id: employeeId,
        assigned_by_employee_id: 0,
        from_date: null,
        to_date: null,
      };

      console.log("Calling APIs...");

      const [tripresponse, voucherresponse] = await Promise.all([
        PostTripSummary(trippayload),
        PostVoucherSummary(voucherpayload),
      ]);

      console.log("Trip response:", tripresponse);
      console.log("Voucher response:", voucherresponse);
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
    console.log("Revert query clicked", row);
  };

  const columns = getVoucherTableColumns(t, theme, handleViewClick, handleRevertQuery);

  const rows = (() => {
    const allRows =
      data?.flatMap(
        (task: any) =>
          task.queries
            ?.filter(
              (q: any) => q.voucher !== null && typeof q.voucher === "object"
            )
            .map((q: any) => {
              const voucher = q.voucher;

              const voucherDetailId =
                q.food_voucher_detail_id || q.hotel_voucher_detail_id;
              let filteredVoucher = voucher;

              return {
                ...(filteredVoucher || {}),
                id: filteredVoucher?.voucher_id ?? `query-${q.query_id}`,
                voucher_id: filteredVoucher?.voucher_id ?? null,
                invoice_no: filteredVoucher?.invoice_no ?? "",
                voucher_date: filteredVoucher?.voucher_date ?? null,
                invoice_type: filteredVoucher?.invoice_type ?? null,
                trip_name: filteredVoucher?.trip_name ?? "",
                query_by: q.query_by,
                query_text: q.query_text,
                query_id: q.query_id,
                query_on: q.query_on,
                task_id: q.task_id,
                task_status: q.task_status,
                has_liquor:
                  Array.isArray(filteredVoucher?.liquor_items) &&
                  filteredVoucher.liquor_items.length > 0,
                answer: q.query_response ?? "",
                voucher_detail_id: voucherDetailId,
              };
            }) || []
      ) || [];

    const uniqueRows = allRows.filter((row: any, index: any, self: any) => {
      if (row.voucher_id === null) return true;
      return (
        index === self.findIndex((r: any) => r.voucher_id === row.voucher_id)
      );
    });

    return uniqueRows;
  })();

  console.log("Rows count:", rows.length, "Rows:", rows);

  const transformAndSortQueries = (data: any[]): any[] => {
    return data
      .flatMap((task: any) =>
        (task.queries as any[]).map((query: any) => ({
          query_id: query.query_id,
          query_text: query.query_text,
          query_response: query.query_response,
          query_by: query.query_by,
          query_on: query.query_on,
          task_status: query.task_status,
        }))
      )
      .sort((a, b) => a.query_id - b.query_id);
  };

  // Close inner dialog ONLY if the currently selected voucher no longer exists in the updated data
  useEffect(() => {
    const currentDataKey = JSON.stringify(data);
    
    // Only process if data has actually changed
    if (currentDataKey === previousDataRef.current) {
      return;
    }
    
    previousDataRef.current = currentDataKey;
    
    console.log("Data changed, dialogOpen:", dialogOpen, "selectedRow:", selectedRow?.voucher_id);
    
    if (dialogOpen && selectedRow) {
      // Check if the voucher still exists in the updated data
      const stillExists = data?.some((task: any) => 
        task.queries?.some((q: any) => q.voucher?.voucher_id === selectedRow.voucher_id)
      );
      
      console.log("Voucher", selectedRow.voucher_id, "still exists:", stillExists);
      
      if (!stillExists) {
        console.log("Voucher removed from data, closing inner dialog only");
        handleCloseDialog();
      }
    }
  }, [data, dialogOpen, selectedRow]);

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
          fromSentBack={fromSentBack}
          onClose={handleCloseDialog}
          data={selectedRow}
          onAlert={handleAlert}
          onDeleteSuccess={() => {
            handleAlert("success", "Voucher deleted successfully.");
            handleCloseDialog();
          }}
          showDeleteButton={false}
          queries={conversation}
          tripName={tripName ?? ""}
          answer={answerText}
          onAnswerChange={setAnswerText}
          isQueryFetchComplete={isQueryFetchComplete}
          onSend={handleSendReply}
          fromSubmitter={fromSubmitter}
          onResubmitSuccess={async () => {
            console.log("=== RESUBMIT SUCCESS STARTED ===");
            console.log("Before refresh - Rows:", rows.length);
            
            // Close inner dialog FIRST
            setDialogOpen(false);
            setSelectedRow(null);
            setConversation([]);
            setAnswerText("");
            setTripName(null);
            setQueryTaskId(null);
            setFromSubmitter(false);
            
            // Then refresh data - this will update the parent's voucherData
            await fetchVoucherQueryData();
            
            console.log("=== RESUBMIT SUCCESS COMPLETED ===");
            // Parent useEffect will handle closing main dialog if voucherData.length === 0
          }}
        />
      )}

      <CustomDialog
        open={false}
        onClose={handleCloseQueryDialog}
        title="Voucher Query Conversation"
        maxWidth="sm"
        fullWidth
        titleBarColor={theme.palette.primary.main}
        content={
          <QueryViewer
            queries={conversation}
            tripName={tripName ?? ""}
            answer={answerText}
            onAnswerChange={setAnswerText}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={handleSendReply}
            fromSubmitter={fromSubmitter}
          />
        }
      />

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
    </Box>
  );
};

export default VoucherDetails;