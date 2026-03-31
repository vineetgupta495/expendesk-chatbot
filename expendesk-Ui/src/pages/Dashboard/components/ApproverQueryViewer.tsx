import React, { useEffect, useState } from "react";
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
    Tabs,
    Tab,
    Alert,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import PersonIcon from "@mui/icons-material/Person";
import { useTranslation } from "react-i18next";
import { formatDatetoddMMYYYY } from "../../../components/utis/dateParsingmethod";
import { QueryItem } from "./buildConversationFromTaskList";
import { authService } from "../../../services/api";

interface Props {
    previousQueries: QueryItem[];
    nextQueries: QueryItem[];
    tripName?: string;
    answer: string;
    onAnswerChange: (value: string) => void;
    onSend?: (msg: string) => void;
    onSendApprover?: (approvedAmount: number, queryResponse: string, queryId: number) => void;
    consolidatedList?: any[];
    fromSubmitter?: boolean;
    disabled?: boolean;
    currentTaskApprovedAmount?: any;
    nextHasPendingParentQuery?: boolean;
    hasPendingParentQuery?: boolean;
    fromQuerDetailsApprover?: boolean;
}

const ApproverQueryViewer: React.FC<Props> = ({
    previousQueries,
    nextQueries,
    tripName,
    answer,
    onAnswerChange,
    onSend,
    onSendApprover,
    consolidatedList,
    fromSubmitter = false,
    disabled = false,
    currentTaskApprovedAmount,
    nextHasPendingParentQuery = false,
    hasPendingParentQuery = false,
    fromQuerDetailsApprover = true
}) => {

    const theme = useTheme();
    const { t } = useTranslation();
    const currentEmployeeName = authService.getEmployeeName() || "";

    const [activeTab, setActiveTab] = useState(0);
    const [approvedAmount, setApprovedAmount] = useState<number | "">("");

    useEffect(() => {
        if (
            currentTaskApprovedAmount !== undefined &&
            currentTaskApprovedAmount !== null
        ) {
            setApprovedAmount(Number(currentTaskApprovedAmount));
        }
    }, [currentTaskApprovedAmount]);

    useEffect(() => {
        // If Current tab is active but has no data, switch to Previous tab
        if (activeTab === 1 && nextQueries.length === 0) {
            setActiveTab(0);
        }
    }, [nextQueries, activeTab]);

    const isNextTab = activeTab === 1;
    const queries = isNextTab ? nextQueries : previousQueries;

    const visibleQueries = queries;
    const latest = queries[queries.length - 1];

    const previousLatest = previousQueries[previousQueries.length - 1];
    const isPreviousTabDisabled =
        previousLatest?.query_by === currentEmployeeName &&
        (previousLatest?.query_response === null || previousLatest?.query_response === "");

    const hasUserPendingQuery =
        latest?.query_by === currentEmployeeName &&
        (latest?.query_response === null || latest?.query_response === "");

    const shouldDisableInput = isPreviousTabDisabled || hasUserPendingQuery;


    let alertMessage = "";
    if (shouldDisableInput) {
        alertMessage = "You have already submitted a query. Please wait for a response before submitting another query.";
    }

    const handleSend = () => {
        if (isNextTab && onSendApprover && latest?.query_id) {
            onSendApprover(Number(approvedAmount), answer, latest.query_id);
        } else if (onSend) {
            onSend(answer);
        }
    };

    return (
        <Box display="flex" flexDirection="column" gap={2} p={1}>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
                <Tab
                    label={`Previous (${previousQueries.length})`}
                    disabled={false}
                />
                <Tab
                    label={`Current (${nextQueries.length})`}
                    disabled={nextQueries.length === 0}
                />
            </Tabs>

            {queries.length > 0 && (
                <>
                    <Box sx={{
                        px: 2,
                        py: 1,
                        backgroundColor: "#f9fafb",
                        borderRadius: "8px",
                        display: "flex",
                        flexDirection: "row",
                        gap: 3,
                    }}>
                        {tripName && (
                            <Typography fontSize={13}>
                                <Box
                                    component="span"
                                    sx={{ color: "secondary.main", fontWeight: 500 }}
                                >
                                    {tripName}
                                </Box>
                            </Typography>
                        )}

                        {latest?.response_on ? (
                            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                                Response by :{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "secondary.main", fontWeight: 500 }}
                                >
                                    <b>{latest.response_by}</b>
                                </Box>{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "text.primary", fontWeight: 400 }}
                                >
                                    on
                                </Box>{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "secondary.main", fontWeight: 500 }}
                                >
                                    {formatDatetoddMMYYYY(latest.response_on)}
                                </Box>
                            </Typography>
                        ) : (
                            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                                Query by :{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "secondary.main", fontWeight: 500 }}
                                >
                                    <b>{latest.query_by}</b>
                                </Box>{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "text.primary", fontWeight: 400 }}
                                >
                                    on
                                </Box>{" "}
                                <Box
                                    component="span"
                                    sx={{ color: "secondary.main", fontWeight: 500 }}
                                >
                                    {formatDatetoddMMYYYY(latest.query_on)}
                                </Box>
                            </Typography>
                        )}
                    </Box>

                    <Divider />

                    {/* CHAT */}
                    {visibleQueries.map(q => (
                        <Box key={q.query_id} display="flex" flexDirection="column" gap={1}>
                            {/* QUERY */}
                            <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                justifyContent={isNextTab ? "flex-start" : "flex-end"}
                                sx={{ width: "100%" }}
                            >
                                {isNextTab && (
                                    <Avatar sx={{ bgcolor: theme.palette.error.main, width: 28, height: 28 }}>
                                        <HelpOutlineIcon fontSize="inherit" />
                                    </Avatar>
                                )}

                                <Box
                                    sx={{
                                        p: 1,
                                        backgroundColor: theme.palette.secondary.light,
                                        borderRadius: "12px",
                                        maxWidth: "70%",
                                    }}
                                >
                                    <Typography fontSize={14} color="error.main">
                                        {q.query_text}
                                    </Typography>
                                </Box>

                                {!isNextTab && (
                                    <Avatar sx={{ bgcolor: theme.palette.error.main, width: 28, height: 28 }}>
                                        <HelpOutlineIcon fontSize="inherit" />
                                    </Avatar>
                                )}
                            </Stack>

                            {/* RESPONSE */}
                            {q.query_response?.trim() && (
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    justifyContent={isNextTab ? "flex-end" : "flex-start"}
                                    sx={{ width: "100%" }}
                                >
                                    {!isNextTab && (
                                        <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 28, height: 28 }}>
                                            <PersonIcon fontSize="small" />
                                        </Avatar>
                                    )}

                                    <Box
                                        sx={{
                                            p: 1,
                                            backgroundColor: theme.palette.secondary.light,
                                            borderRadius: "12px",
                                            maxWidth: "70%",
                                        }}
                                    >
                                        <Typography fontSize={14} color="primary.main">
                                            {q.query_response}
                                        </Typography>
                                    </Box>

                                    {isNextTab && (
                                        <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 28, height: 28 }}>
                                            <PersonIcon fontSize="small" />
                                        </Avatar>
                                    )}
                                </Stack>
                            )}
                        </Box>
                    ))}
                </>
            )}

            {/* Show "No queries available" message if no queries */}
            {queries.length === 0 && (
                <Typography align="center" color="text.secondary" mt={2}>
                    No queries available
                </Typography>
            )}

            {/* SHOW ALERT MESSAGE IF INPUT IS DISABLED */}
            {!fromSubmitter && shouldDisableInput && alertMessage && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                    {alertMessage}
                </Alert>
            )}

            {/* APPROVED AMOUNT INPUT (Only for Next tab) */}
            {!fromSubmitter && fromQuerDetailsApprover && isNextTab && (
                <TextField
                    fullWidth
                    type="number"
                    label="Approved Amount"
                    value={approvedAmount}
                    disabled={disabled || shouldDisableInput}
                    onChange={e => setApprovedAmount(Number(e.target.value))}
                    placeholder="Enter approved amount"
                    sx={{ mb: 1 }}
                />
            )}

            {/* INPUT - ALWAYS SHOW FOR BOTH TABS (unless fromSubmitter or fromQuerDetailsApprover is true) */}
            {!fromSubmitter && fromQuerDetailsApprover && (
                <TextField
                    fullWidth
                    multiline
                    minRows={1}
                    maxRows={4}
                    value={answer}
                    disabled={disabled || shouldDisableInput}
                    onChange={(e) => onAnswerChange(e.target.value)}
                    placeholder={t("Approver.hotelConsolidation.TypeYourQuery")}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={handleSend}
                                    disabled={
                                        disabled ||
                                        !answer.trim() ||
                                        (isNextTab && (approvedAmount === "" || approvedAmount === 0)) ||
                                        shouldDisableInput
                                    }
                                    sx={{
                                        color: theme.palette.primary.main,
                                        "&.Mui-disabled": {
                                            color: theme.palette.action.disabled,
                                        },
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
            )}
        </Box>
    );
};

export default ApproverQueryViewer;