import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  useTheme,
  Avatar,
  Stack,
  Divider,
  Alert,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import PersonIcon from "@mui/icons-material/Person";
import { useTranslation } from "react-i18next";
import { formatDatetoddMMYYYY } from "../utis/dateParsingmethod";
import { authService } from "../../services/api";

interface QueryItem {
  query_id: number;
  query_text: string;
  query_by: string;
  query_on: string;
  query_response?: string | null;
  response_by?: string;
  response_on?: string;
  has_pending_parent_query?: boolean;
}

interface QueryViewerProps {
  queries: QueryItem[];
  tripName?: string;
  answer: string;
  onAnswerChange: (value: string) => void;
  onSend?: () => void;
  isQueryFetchComplete?: boolean;
  fromSubmitter?: boolean;
  isPreviousQueries?: boolean;
  readOnly?: boolean;
}

const QueryViewer: React.FC<QueryViewerProps> = ({
  queries,
  tripName,
  answer,
  onAnswerChange,
  fromSubmitter = false,
  isPreviousQueries = false,
  readOnly,
}) => {
  const theme = useTheme();
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation();

  if (!queries || queries.length === 0) {
    return (
      <Box p={2} textAlign="center">
        <Typography variant="body2" color="text.secondary">
          No queries available.
        </Typography>
      </Box>
    );
  }

  const lastUnansweredQuery = [...queries]
    .reverse()
    .find((q) => !q.query_response?.trim());

  const queriesToShow = showAll ? queries : [queries[queries.length - 1]];

  const latest = queries[queries.length - 1];

  const currentEmployeeName = authService.getEmployeeName() || "";

  const previousLatest = queries[0];
  const isPreviousTabDisabled =
    previousLatest?.query_by === currentEmployeeName &&
    (previousLatest?.query_response === null || previousLatest?.query_response === "");

  const hasUserPendingQuery =
    latest?.query_by === currentEmployeeName &&
    (latest?.query_response === null || latest?.query_response === "");

  const shouldDisableInput = isPreviousTabDisabled || hasUserPendingQuery;

  let alertMessage = "";
  if (shouldDisableInput) {
    alertMessage =
      "This query is awaiting a response. You cannot submit a new query until the pending query is answered.";
  }

  const getMessageAlignment = (isQuery: boolean, hasResponse: boolean) => {
    if (isPreviousQueries) {
      return isQuery ? "flex-end" : "flex-start";
    } else {
      return isQuery ? "flex-start" : "flex-end";
    }
  };

  const getMessageColor = (isQuery: boolean) => {
    if (isPreviousQueries) {
      return isQuery
        ? theme.palette.primary.main
        : theme.palette.secondary.main;
    } else {
      return isQuery
        ? theme.palette.error.main
        : theme.palette.primary.main;
    }
  };

  const getAvatarProps = (isQuery: boolean) => {
    if (isPreviousQueries) {
      return isQuery
        ? {
          icon: <PersonIcon fontSize="small" />,
          color: theme.palette.primary.main,
        }
        : {
          icon: <HelpOutlineIcon fontSize="inherit" />,
          color: theme.palette.secondary.main,
        };
    } else {
      return isQuery
        ? {
          icon: <HelpOutlineIcon fontSize="inherit" />,
          color: theme.palette.error.main,
        }
        : {
          icon: <PersonIcon fontSize="small" />,
          color: theme.palette.primary.main,
        };
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={1} p={0.5}>
      {(tripName || queries.length > 0) && (
        <Box
          sx={{
            px: 2,
            py: 1,
            backgroundColor: "#f9fafb",
            borderRadius: "8px",
            mb: 1,
            display: "flex",
            flexDirection: "row",
            gap: 3,
          }}
        >
          {tripName && (
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
              {t("VoucherQuerDialog.table.Trip")}:{" "}
              <Box
                component="span"
                sx={{ color: "secondary.main", fontWeight: 500 }}
              >
                {tripName}
              </Box>
            </Typography>
          )}
          {queries.length > 0 &&
            (() => {
              const latest = queries[0];

              if (isPreviousQueries) {
                return (
                  <>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.ResponseBy")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {latest.response_by || "-"}
                      </Box>
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.ResponseOn")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {latest.response_on
                          ? formatDatetoddMMYYYY(latest.response_on)
                          : "-"}
                      </Box>
                    </Typography>
                  </>
                );
              } else {
                return latest.response_by ? (
                  <>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.QueryBy")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {latest.query_by}
                      </Box>
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.QueryOn")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {formatDatetoddMMYYYY(latest.query_on)}
                      </Box>
                    </Typography>
                  </>
                ) : (
                  <>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.QueryBy")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {latest.query_by}
                      </Box>
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                      {t("VoucherQuerDialog.QueryOn")}:{" "}
                      <Box
                        component="span"
                        sx={{ color: "secondary.main", fontWeight: 500 }}
                      >
                        {formatDatetoddMMYYYY(latest.query_on)}
                      </Box>
                    </Typography>
                  </>
                );
              }
            })()}
        </Box>
      )}
      <Divider />

      {queries.length > 1 && (
        <Box textAlign="center" mt={0.5}>
          {!showAll ? (
            <Typography
              variant="body2"
              color="primary"
              sx={{ cursor: "pointer", textDecoration: "underline" }}
              onClick={() => setShowAll(true)}
            >
              {t("VoucherQuerDialog.loadMsg")} ({queries.length - 1}{" "}
              {t("VoucherQuerDialog.loadSubmsg")})
            </Typography>
          ) : (
            <Box>
              <button
                style={{
                  background: theme.palette.primary.main,
                  color: "#fff",
                  border: "none",
                  borderRadius: "16px",
                  padding: "4px 16px",
                  cursor: "pointer",
                  marginBottom: "8px",
                }}
                onClick={() => setShowAll(false)}
              >
                {t("VoucherQuerDialog.Showless")}
              </button>
            </Box>
          )}
        </Box>
      )}

      {queriesToShow.map((q) => {
        const isAnswered = !!q.query_response?.trim();

        return (
          <Box key={q.query_id} display="flex" flexDirection="column" gap={1}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              justifyContent={getMessageAlignment(true, false)}
            >
              {getMessageAlignment(true, false) === "flex-start" && (
                <Avatar
                  sx={{
                    bgcolor: getAvatarProps(true).color,
                    width: 28,
                    height: 28,
                  }}
                >
                  {getAvatarProps(true).icon}
                </Avatar>
              )}

              <Box
                sx={{
                  p: 1,
                  backgroundColor: theme.palette.secondary.light,
                  borderRadius: "12px",
                  border: `1px solid ${theme.palette.secondary.light}`,
                  maxWidth: "75%",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 400,
                    color: getMessageColor(true),
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {q.query_text}
                </Typography>
              </Box>

              {getMessageAlignment(true, false) === "flex-end" && (
                <Avatar
                  sx={{
                    bgcolor: getAvatarProps(true).color,
                    width: 28,
                    height: 28,
                  }}
                >
                  {getAvatarProps(true).icon}
                </Avatar>
              )}
            </Stack>

            {/* Response Message */}
            {isAnswered && (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent={getMessageAlignment(false, true)}
              >
                {getMessageAlignment(false, true) === "flex-start" && (
                  <Avatar
                    sx={{
                      bgcolor: getAvatarProps(false).color,
                      width: 28,
                      height: 28,
                    }}
                  >
                    {getAvatarProps(false).icon}
                  </Avatar>
                )}

                <Box
                  sx={{
                    p: 1,
                    backgroundColor: theme.palette.secondary.light,
                    borderRadius: "12px",
                    border: `1px solid ${theme.palette.secondary.light}`,
                    maxWidth: "75%",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 400,
                      color: getMessageColor(false),
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {q.query_response}
                  </Typography>
                </Box>

                {getMessageAlignment(false, true) === "flex-end" && (
                  <Avatar
                    sx={{
                      bgcolor: getAvatarProps(false).color,
                      width: 28,
                      height: 28,
                    }}
                  >
                    {getAvatarProps(false).icon}
                  </Avatar>
                )}
              </Stack>
            )}
          </Box>
        );
      })}

      {/* Show alert message if there's a pending query */}
      {alertMessage && !readOnly && (
        <Box mt={1}>
          <Alert severity="warning" sx={{ fontSize: 13 }}>
            {alertMessage}
          </Alert>
        </Box>
      )}

      {!isPreviousQueries &&
        (lastUnansweredQuery || !fromSubmitter) &&
        readOnly === false && (
          <Box>
            <TextField
              placeholder={
                isPreviousQueries
                  ? t("VoucherQuerDialog.message1")
                  : t("VoucherQuerDialog.message2")
              }
              multiline
              fullWidth
              value={answer}
              onChange={(e) => onAnswerChange(e.target.value)}
              variant="outlined"
              disabled={shouldDisableInput}
              sx={{
                backgroundColor: shouldDisableInput ? "#f5f5f5" : "#fff",
                borderRadius: "16px",
                fontSize: "14px",
                "& .MuiOutlinedInput-root": {
                  fontSize: "1rem",
                  fontFamily: '"Roboto","Helvetica","Arial",sans-serif',
                  fontWeight: 400,
                  lineHeight: "1.4375em",
                  letterSpacing: "0.00938em",
                  color: shouldDisableInput ? "#999" : "#333",
                  boxSizing: "border-box",
                  cursor: shouldDisableInput ? "not-allowed" : "text",
                  display: "inline-flex",
                  alignItems: "center",
                  borderRadius: "4px",
                  padding: "6.5px 14px",
                },
              }}
            />
          </Box>
        )}

      {isPreviousQueries && readOnly === false && (
        <Box>
          <TextField
            placeholder="Start a new conversation..."
            multiline
            fullWidth
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            variant="outlined"
            disabled={shouldDisableInput}
            sx={{
              backgroundColor: shouldDisableInput ? "#f5f5f5" : "#fff",
              borderRadius: "16px",
              fontSize: "14px",
              "& .MuiOutlinedInput-root": {
                fontSize: "1rem",
                fontFamily: '"Roboto","Helvetica","Arial",sans-serif',
                fontWeight: 400,
                lineHeight: "1.4375em",
                letterSpacing: "0.00938em",
                color: shouldDisableInput ? "#999" : "#333",
                boxSizing: "border-box",
                cursor: shouldDisableInput ? "not-allowed" : "text",
                display: "inline-flex",
                alignItems: "center",
                borderRadius: "4px",
                padding: "6.5px 14px",
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default QueryViewer;