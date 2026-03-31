import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Fab,
  FormControlLabel,
  IconButton,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { askSqlChatbot, downloadSqlChatbotExcel, SqlChatbotHistoryItem } from "../../server/api/sqlChatbotApi";

type ResultRow = Record<string, unknown>;

type ChatMessage = {
  id: string;
  role: "user" | "bot";
  text: string;
  sql?: string;
  rows?: ResultRow[];
  error?: boolean;
};

const QUICK_PROMPTS = [
  "department code of IT",
  "iso code of India",
  "currency code of Chinese Yuan",
];

const createMessageId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const getColumns = (rows: ResultRow[]): string[] => {
  const set = new Set<string>();
  rows.forEach((row) => Object.keys(row).forEach((key) => set.add(key)));
  return Array.from(set);
};

const valueToText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return "-";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
};

const buildHistoryPayload = (messages: ChatMessage[]): SqlChatbotHistoryItem[] =>
  messages
    .filter((message) => message.role === "user" || message.role === "bot")
    .slice(-8)
    .map((message) => ({
      role: message.role === "user" ? "user" : "assistant",
      content: message.text,
    }));

const SqlDatabaseChatbot = () => {
  const [open, setOpen] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloadingMessageId, setDownloadingMessageId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createMessageId(),
      role: "bot",
      text: "Ask anything from ExpenseDesk DB. I can answer with SQL-backed results, tables, and summaries.",
    },
  ]);

  useEffect(() => {
    if (!open) {
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  const send = async (quickQuestion?: string) => {
    const question = (quickQuestion ?? input).trim();
    if (!question || loading) {
      return;
    }

    const history = buildHistoryPayload(messages);
    setMessages((prev) => [
      ...prev,
      {
        id: createMessageId(),
        role: "user",
        text: question,
      },
    ]);
    setInput("");
    setLoading(true);

    try {
      const response = await askSqlChatbot({
        question,
        showSql,
        history,
      });

      const rows = Array.isArray(response.data) ? response.data : [];
      const text = response.answer || response.message || "Query processed successfully";

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "bot",
          text,
          sql: response.sql,
          rows,
          error: !response.success,
        },
      ]);
    } catch (error) {
      const message =
        (error as { response?: { data?: { detail?: string; message?: string } } })?.response?.data?.message ||
        (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        (error as { message?: string })?.message ||
        "Query could not be processed";

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "bot",
          text: message,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    if (loading) {
      return;
    }
    setMessages([
      {
        id: createMessageId(),
        role: "bot",
        text: "Fresh chat started. Ask a DB question.",
      },
    ]);
    setInput("");
  };

  const downloadExcel = async (message: ChatMessage) => {
    if (!message.rows || message.rows.length === 0 || downloadingMessageId) {
      return;
    }
    setDownloadingMessageId(message.id);
    try {
      await downloadSqlChatbotExcel({
        rows: message.rows,
        question: message.text,
      });
    } catch (error) {
      const messageText =
        (error as { response?: { data?: { detail?: string; message?: string } } })?.response?.data?.message ||
        (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Excel download failed";

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "bot",
          text: messageText,
          error: true,
        },
      ]);
    } finally {
      setDownloadingMessageId(null);
    }
  };

  return (
    <>
      {!open && (
        <Fab
          color="primary"
          aria-label="open-sql-chatbot"
          onClick={() => setOpen(true)}
          sx={{
            position: "fixed",
            right: 22,
            bottom: 22,
            zIndex: 1400,
            boxShadow: 8,
            "&::after": {
              content: '""',
              position: "absolute",
              inset: -6,
              borderRadius: "50%",
              border: "2px solid rgba(122, 92, 224, 0.35)",
            },
          }}
        >
          <ChatBubbleOutlineRoundedIcon />
        </Fab>
      )}

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100vw", sm: 470 },
            maxWidth: "100vw",
            overflow: "hidden",
            background: "linear-gradient(180deg, #fbfaff 0%, #f4f6fb 100%)",
          },
        }}
      >
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <Box
            sx={{
              px: 2,
              py: 1.6,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "linear-gradient(120deg, #6f54d8 0%, #8c73ea 100%)",
              color: "#fff",
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                ExpenseDesk DB Assistant
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                SQL-backed responses from live database
              </Typography>
            </Box>
            <IconButton onClick={() => setOpen(false)} sx={{ color: "inherit" }}>
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          <Box
            sx={{
              px: 2,
              py: 0.75,
              borderBottom: "1px solid",
              borderColor: "divider",
              backgroundColor: "rgba(255,255,255,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <FormControlLabel
              sx={{ m: 0 }}
              control={
                <Switch size="small" checked={showSql} onChange={(event) => setShowSql(event.target.checked)} />
              }
              label={<Typography variant="body2">Show SQL</Typography>}
            />

            <Tooltip title="Clear chat">
              <span>
                <IconButton size="small" disabled={loading} onClick={resetChat}>
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>

          <Box
            sx={{
              px: 2,
              py: 1,
              display: "flex",
              gap: 0.8,
              overflowX: "auto",
              borderBottom: "1px solid",
              borderColor: "divider",
              bgcolor: "rgba(255,255,255,0.45)",
            }}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <Chip
                key={prompt}
                size="small"
                label={prompt}
                onClick={() => void send(prompt)}
                disabled={loading}
                sx={{ borderRadius: 1.5 }}
              />
            ))}
          </Box>

          <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 2 }}>
            {messages.map((message) => {
              const rows = message.rows || [];
              const columns = getColumns(rows);
              return (
                <Box
                  key={message.id}
                  sx={{
                    mb: 1.6,
                    display: "flex",
                    justifyContent: message.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      px: 1.5,
                      py: 1.2,
                      maxWidth: "95%",
                      borderRadius: 2.2,
                      color: message.role === "user" ? "#fff" : "text.primary",
                      background:
                        message.role === "user"
                          ? "linear-gradient(120deg, #6f54d8 0%, #8b71ea 100%)"
                          : "#fff",
                      border: "1px solid",
                      borderColor:
                        message.role === "user"
                          ? "transparent"
                          : message.error
                            ? "error.main"
                            : "rgba(16,24,40,0.09)",
                    }}
                  >
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.45 }}>
                      {message.text}
                    </Typography>

                    {showSql && message.sql && (
                      <Box
                        component="pre"
                        sx={{
                          mt: 1,
                          mb: 0,
                          p: 1,
                          borderRadius: 1,
                          fontSize: "0.74rem",
                          bgcolor: message.role === "user" ? "rgba(255,255,255,0.18)" : "#f1f4fb",
                          overflowX: "auto",
                        }}
                      >
                        {message.sql}
                      </Box>
                    )}

                    {rows.length > 0 && (
                      <>
                        <Box sx={{ mt: 1.1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            {rows.length} row{rows.length > 1 ? "s" : ""}
                          </Typography>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={
                              downloadingMessageId === message.id ? (
                                <CircularProgress size={12} />
                              ) : (
                                <DownloadRoundedIcon fontSize="small" />
                              )
                            }
                            disabled={downloadingMessageId !== null}
                            onClick={() => void downloadExcel(message)}
                            sx={{
                              textTransform: "none",
                              fontSize: "0.75rem",
                              borderRadius: 1.5,
                              minWidth: 124,
                            }}
                          >
                            {downloadingMessageId === message.id ? "Exporting..." : "Download Excel"}
                          </Button>
                        </Box>

                        <TableContainer
                          sx={{
                            mt: 0.8,
                            maxHeight: 260,
                            borderRadius: 1,
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <Table size="small" stickyHeader>
                            <TableHead>
                              <TableRow>
                                {columns.map((column) => (
                                  <TableCell
                                    key={`${message.id}-head-${column}`}
                                    sx={{ fontWeight: 600, bgcolor: "#f3f5f9" }}
                                  >
                                    {column}
                                  </TableCell>
                                ))}
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {rows.map((row, rowIndex) => (
                                <TableRow key={`${message.id}-row-${rowIndex}`}>
                                  {columns.map((column) => (
                                    <TableCell key={`${message.id}-${rowIndex}-${column}`}>
                                      {valueToText(row[column])}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </>
                    )}
                  </Paper>
                </Box>
              );
            })}

            {loading && (
              <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
                <Paper
                  elevation={0}
                  sx={{
                    px: 1.5,
                    py: 1.2,
                    borderRadius: 2.2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "#fff",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <CircularProgress size={16} />
                  <Typography variant="body2">Analyzing and executing SQL...</Typography>
                </Paper>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          <Divider />

          <Box sx={{ p: 1.5, display: "grid", gridTemplateColumns: "1fr auto", gap: 1 }}>
            <TextField
              fullWidth
              size="small"
              multiline
              maxRows={3}
              placeholder="Ask a data question..."
              value={input}
              disabled={loading}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
            />
            <Button
              variant="contained"
              endIcon={<SendRoundedIcon />}
              disabled={loading || !input.trim()}
              onClick={() => void send()}
              sx={{ px: 2, minWidth: 96 }}
            >
              Send
            </Button>
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default SqlDatabaseChatbot;
