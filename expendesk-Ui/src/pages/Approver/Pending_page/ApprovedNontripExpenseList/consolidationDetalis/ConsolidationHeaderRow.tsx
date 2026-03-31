import React from "react";
import {
    Box,
    Chip,
    IconButton,
    Tooltip,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import InfoRow from "../../../../../components/InfoRow/InfoRow";
import { formatDate } from "../../../../../components/formatDate";
import NewReleasesSharpIcon from "@mui/icons-material/NewReleasesSharp";
import ConsolidationDialogs from "./ConsolidationDialogs";
import { useTranslation } from "react-i18next";
import { formatAmount } from "../../../../../components/utis/numberFormate";



interface ConsolidationHeaderRowProps {
    consolidation: any;
    submittedBy?: string;
    submittedDate?: string;
    isExceeded: boolean;
    approvedAmountValue: string;
    setApprovedAmountValue: (val: string) => void;
    onApprovedAmountChange?: (val: number) => void;
    isDelegated?: boolean;
    delegatedBy?: string;
    openReasonDialog: boolean;
    openDelegationDialog?: boolean;
    handleOpenReasonDialog: () => void;
    handleCloseReasonDialog: () => void;
    handleOpenDelegationDialog?: () => void;
    handleCloseDelegationDialog?: () => void;
}

const ConsolidationHeaderRow: React.FC<ConsolidationHeaderRowProps> = ({
    consolidation,
    submittedBy,
    submittedDate,
    isExceeded,
    isDelegated,
    delegatedBy,
    openReasonDialog,
    handleOpenReasonDialog,
    handleCloseReasonDialog,
    handleOpenDelegationDialog,
    handleCloseDelegationDialog,
    openDelegationDialog
}) => {
    const { t } = useTranslation()
    return (
        <>
            {/* Header Row */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: { xs: 1, sm: 2 },
                    alignItems: { xs: "flex-start", sm: "center" },
                    flex: 1,
                    minWidth: 0,
                }}
            >
                <InfoRow label={t("common.date")} value={formatDate(consolidation.consolidation_date)} />
                <InfoRow label={t("common.category")} value={consolidation.expense_type} />
                <InfoRow
                    label={t("nonTrip.claimed")}
                    value={formatAmount(consolidation.claimed_amount)}
                    color={isExceeded ? "error.main" : "success.main"}
                    fontWeight={600}
                />
                {consolidation.approved_amount != null && (
                    <InfoRow label={t("common.statuses.Approved")} value={formatAmount(consolidation.approved_amount)} />
                )}
                {consolidation.rejected_amount != null && (
                    <InfoRow label={t("common.statuses.Rejected")} value={formatAmount(consolidation.rejected_amount)} />
                )}
                <InfoRow
                    label={t("common.SubmittedBy")}
                    value={`${submittedBy ?? ""}${submittedBy && submittedDate ? " / " : ""}${formatDate(submittedDate ?? "") ?? ""}`}
                />
                <InfoRow
                    label={t("nonTrip.eligibility")}
                    value={
                        consolidation.eligibility_amount === -1 || consolidation.eligibility_amount == null
                            ? "No Limit"
                            : formatAmount(consolidation.eligibility_amount)
                    }
                />
                {consolidation.remarks && consolidation.remarks !== "" && (
                    <Tooltip title={t("nonTrip.Explanationtooltip")} arrow>
                        <IconButton
                            size="small"
                            onClick={handleOpenReasonDialog}
                            color="warning"
                            sx={{
                                padding: { xs: "1px", sm: "4px" },
                            }}
                        >
                            <NewReleasesSharpIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )}
            </Box>

            {/* Chips and Buttons */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                    justifyContent: { xs: "flex-start", sm: "center" },
                }}
            >
                {consolidation?.step_sequence_id !== 1 && (
                    <Chip
                        label={`Level ${consolidation.step_sequence_id}`}
                        size="small"
                        sx={{
                            bgcolor:
                                consolidation.step_sequence_id === 2
                                    ? "secondary.dark"
                                    : "secondary.main",
                            color: "white",
                            fontWeight: 600,
                            fontSize: { xs: "0.65rem", sm: "0.75rem" },
                        }}
                    />
                )}

                {isDelegated && (
                    <Tooltip title={`${t("nonTrip.Delegatedby")}: ${delegatedBy}`} arrow placement="top">
                        <Chip
                            icon={<PersonIcon fontSize="small" />}
                            label={t("nonTrip.Delegated")}
                            size="small"
                            variant="outlined"
                            onClick={handleOpenDelegationDialog}
                            sx={(theme) => ({
                                bgcolor: theme.palette.warning.main,
                                color: "white",
                                borderColor: theme.palette.warning.dark,
                                fontWeight: 600,
                                fontSize: { xs: "0.65rem", sm: "0.75rem" },
                                height: { xs: "20px", sm: "24px" },
                                cursor: "pointer",
                                "& .MuiChip-icon": {
                                    color: "white",
                                },
                                "&:hover, &:focus, &:active, &.Mui-focusVisible": {
                                    bgcolor: `${theme.palette.warning.main} !important`,
                                    color: "white !important",
                                    borderColor: `${theme.palette.warning.dark} !important`,
                                    boxShadow: "none !important",
                                    "& .MuiChip-label": {
                                        color: "white !important",
                                    },
                                    "& .MuiChip-icon": {
                                        color: "white !important",
                                    },
                                },
                            })}
                        />
                    </Tooltip>
                )}


            </Box>
            <ConsolidationDialogs
                consolidation={consolidation}
                openDelegationDialog={openDelegationDialog ?? false}
                handleCloseDelegationDialog={handleCloseDelegationDialog ?? (() => { })}
                openReasonDialog={openReasonDialog}
                handleCloseReasonDialog={handleCloseReasonDialog}
            />
        </>
    );
};

export default ConsolidationHeaderRow;
