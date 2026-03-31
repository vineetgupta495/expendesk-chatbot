import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  useTheme,
  IconButton,
  InputAdornment,
  Avatar,
  Stack,
  Divider,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import PersonIcon from "@mui/icons-material/Person";
import { useTranslation } from "react-i18next";
import { formatDatetoddMMYYYY } from "../../../components/utis/dateParsingmethod";
export interface QueryItem {
  task_id: any;
  query_id: number;
  query_text: string;
  query_by: string;
  query_on: string;
  query_response?: string | null;
  response_by?: string;
  response_on?: string;
  task_status?: string;
}

interface QueryViewerProps {
  queries: QueryItem[];
  tripName?: string;
  answer: string;
  onAnswerChange: (value: string) => void;
  onSend?: () => void;
  isQueryFetchComplete?: boolean;
  fromSubmitter?: boolean; // Added to handle submitter mode
  disabled?: boolean;
}

const QueryViewer: React.FC<QueryViewerProps> = ({
  queries,
  tripName,
  answer,
  onAnswerChange,
  onSend,
  fromSubmitter = false,
  disabled= false
}) => {
  const {t} =useTranslation()
  const theme = useTheme();
  const [showAll, setShowAll] = useState(false);
  console.log("the queries!",queries)
  const isValidDate = (dateString: string | null | undefined): boolean => {
    if (!dateString || dateString === "-" || dateString.trim() === "") {
      return false;
    }
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  };

  const shouldDisableTextField = queries.length > 0 && 
  ((!isValidDate(queries[0].response_on) || queries[0].response_on === "-") || 
   queries[0].task_status === "A");

 console.log("disabled at jhuui",disabled)
const visibleQueries = showAll ? queries : queries.slice(-1);
  if (!queries || queries.length === 0) {
    return (
      <Box p={2} textAlign="center">
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {t("Approver.hotelConsolidation.userInputMessage")}
        </Typography>

        <Box mt={2}>
          <TextField
            multiline
            minRows={1}
            maxRows={4}
            fullWidth
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            variant="outlined"
            disabled={disabled}
            placeholder={
              disabled
                    ? t("Approver.hotelConsolidation.AlreadyApproved")
                    : t("Approver.hotelConsolidation.TypeYourQuery")
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={onSend}
                    disabled={!answer?.trim()}
                    sx={{
                      color: theme.palette.primary.main,
                      p: 1,
                    }}
                  >
                    <SendIcon />
                  </IconButton>
                </InputAdornment>
              ),
              sx: {
                padding: "6px 12px",
                fontSize: "14px",
                alignItems: "center",
              },
            }}
            sx={{
              backgroundColor: "#fff",
              borderRadius: "16px",
              fontSize: "14px",
              "& .MuiOutlinedInput-root": {
                borderRadius: "16px",
                paddingRight: "0px",
                "& textarea": {
                  padding: "6px 0",
                  fontSize: "14px",
                  lineHeight: 1.4,
                },
                "&.Mui-focused fieldset": {
                  borderColor: theme.palette.primary.main,
                  boxShadow: `0 0 0 2px ${theme.palette.primary.light}`,
                },
              },
            }}
          />
        </Box>
      </Box>
    );
  }
  const lastUnansweredQuery = [...queries]
    .reverse()
    .find((q) => !q.query_response?.trim());
  console.log("fromSubmitter", fromSubmitter);
  
  return (
    <Box display="flex" flexDirection="column" gap={3} p={1}>
      {(tripName || queries.length > 0) && (
        <Box
          sx={{
            px: 2,
            py: 1,
            backgroundColor: "#f9fafb",
            borderRadius: "8px",
            // mb: 1,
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
              return latest.response_by ? (
                <>
                  <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                    {t("VoucherQuerDialog.ResponseBy")}:{" "}
                    <Box
                      component="span"
                      sx={{ color: "secondary.main", fontWeight: 500 }}
                    >
                      {latest.response_by}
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
            })()}
        </Box>
      )}
      <Divider />
      {queries.length > 1 && (
        <Box textAlign="center" >
          {!showAll ? (
            <Typography
              variant="body2"
              color="primary"
              sx={{ cursor: "pointer", textDecoration: "underline" }}
              onClick={() => setShowAll(true)}
            >
              {t("VoucherQuerDialog.loadMsg")} ({queries.length - 1} {t("VoucherQuerDialog.loadSubmsg")})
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
 

      {visibleQueries.map((q) => {
        const isLatestUnanswered = q.query_id === lastUnansweredQuery?.query_id;
        const isAnswered = !!q.query_response?.trim();
        const hasResponseBy = !!q.response_by;
        console.log("huiwef", queries);
        return (
          <Box key={q.query_id} display="flex" flexDirection="column" gap={1}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              justifyContent={hasResponseBy ? "flex-end" : "flex-start"}
            >
              {!hasResponseBy && (
                <Avatar
                  sx={{
                    bgcolor: theme.palette.error.main,
                    width: 28,
                    height: 28,
                  }}
                >
                  <HelpOutlineIcon fontSize="inherit" />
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
                    color: hasResponseBy
                      ? theme.palette.primary.main
                      : theme.palette.error.main,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {q.query_text}
                </Typography>
              </Box>

              {hasResponseBy && (
                <Avatar
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    width: 28,
                    height: 28,
                  }}
                >
                  <PersonIcon fontSize="small" />
                </Avatar>
              )}
            </Stack>

            {isAnswered && (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent={hasResponseBy ? "flex-start" : "flex-end"}
              >
                {hasResponseBy && (
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.error.main,
                      width: 28,
                      height: 28,
                    }}
                  >
                    <HelpOutlineIcon fontSize="inherit" />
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
                      color: hasResponseBy
                        ? theme.palette.error.main
                        : theme.palette.primary.main,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {q.query_response}
                  </Typography>
                </Box>

                {!hasResponseBy && (
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      width: 28,
                      height: 28,
                    }}
                  >
                    <PersonIcon fontSize="small" />
                  </Avatar>
                )}
              </Stack>
            )}
          </Box>
        );
      })}

      {(lastUnansweredQuery || !fromSubmitter) && (
        <Box mt={2}>
          <TextField
            placeholder={
              shouldDisableTextField
                ? ((queries[0]?.task_status === "A" || disabled)
                    ? t("Approver.hotelConsolidation.AlreadyApproved")
                    : t("Approver.hotelConsolidation.ResponsePending"))
                : ""
            }
            multiline
            minRows={1}
            maxRows={4}
            fullWidth
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            variant="outlined"
            disabled={shouldDisableTextField || disabled}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={onSend}
                    disabled={!answer.trim()}
                    sx={{
                      color: theme.palette.primary.main,
                      p: 1,
                    }}
                  >
                    <SendIcon />
                  </IconButton>
                </InputAdornment>
              ),
              sx: {
                padding: "6px 12px",
                fontSize: "14px",
                alignItems: "center",
              },
            }}
            sx={{
              backgroundColor: "#fff",
              borderRadius: "16px",
              fontSize: "14px",
              "& .MuiOutlinedInput-root": {
                borderRadius: "16px",
                paddingRight: "0px",
                "& textarea": {
                  padding: "6px 0",
                  fontSize: "14px",
                  lineHeight: 1.4,
                },
                "&.Mui-focused fieldset": {
                  borderColor: theme.palette.primary.main,
                  boxShadow: `0 0 0 2px ${theme.palette.primary.light}`,
                },
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default QueryViewer;
