// TripAccordionCard.tsx - Updated to handle defaultExpanded prop
import React, { useState, useEffect, useMemo } from "react";
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Box,
    Stack,
    Divider,
    useTheme,
    Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddExpense from "./AddExpense";
import ManageDraft from "./ManageDraft";
import UpdateTrip from "./UpdateTrip";
import { GetDraftTripVoucher } from "../../server/api/getVoucherDraftsByTrip";
import VoucherDraftExpenseListTrip from "./TripVoucherDraftsList";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { Trip } from "../../intefaces/TripListInterface";
import { formatDate } from "../../components/formatDate";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import { useTranslation } from "react-i18next";
import { isFutureTrip } from "./dateUtils";

interface TripAccordionCardProps {
    trip: Trip;
    defaultExpanded?: boolean;
    onTripUpdated?: () => void;
    onExpandStart?: () => void;
    onExpandEnd?: () => void;
}

const TripAccordionCard: React.FC<TripAccordionCardProps> = ({
    trip,
    defaultExpanded = false,
    onTripUpdated,
    onExpandStart,
    onExpandEnd
}) => {
    console.log("defaultExpanded prop:", trip.no_of_voucher);
    const { t } = useTranslation();
    const [expanded, setExpanded] = useState(defaultExpanded);
    const [draftVouchers, setDraftVouchers] = useState<VoucherExtractedData[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false); // ✅ tracks if fetch has completed at least once
    const theme = useTheme();

    useEffect(() => {
        if (defaultExpanded) {
            fetchDraftVouchers();
        }
    }, [defaultExpanded]);

    const isExpandDisabled = useMemo(
        () => isFutureTrip(trip.from_date, trip.to_date),
        [trip.from_date, trip.to_date]
    );

    // ✅ FIXED: Only collapse after a fetch has completed and truly returned empty data
    useEffect(() => {
        if (hasFetched && expanded && draftVouchers.length === 0) {
            setExpanded(false);
        }
    }, [draftVouchers, expanded, hasFetched]);

    const fetchDraftVouchers = async () => {
        try {
            onExpandStart?.();
            setLoading(true);

            const response = await GetDraftTripVoucher(Number(trip.trip_id));
            setDraftVouchers(response.data.voucher_drafts);
        } catch (error) {
            console.error("Error fetching draft vouchers:", error);
        } finally {
            setLoading(false);
            setHasFetched(true); // ✅ mark that fetch has completed (success or error)
            onExpandEnd?.();
        }
    };

    const toggleExpand = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isExpandDisabled) return;

        const newExpanded = !expanded;
        setExpanded(newExpanded);

        if (newExpanded) {
            fetchDraftVouchers();
        }
    };

    return (
        <Accordion expanded={expanded && !isExpandDisabled && (trip.no_of_voucher ?? 0) > 0}>
            <AccordionSummary
                onClick={(e) => e.stopPropagation()}
                expandIcon={
                    <Tooltip
                        title={
                            isExpandDisabled
                                ? t(t("DraftExpenses.tripAccordian.FutureDateValidationForExpend"))
                                : (draftVouchers.length === 0 && hasFetched)
                                    ? t("EmptyDataField.NoVouchersFound")
                                    : t("common.Expand")
                        }
                        arrow
                    >
                        <span>
                            <ExpandMoreIcon
                                onClick={toggleExpand}
                                sx={{
                                    cursor: isExpandDisabled ? "not-allowed" : "pointer",
                                    opacity: isExpandDisabled ? 0.4 : 1,
                                }}
                            />
                        </span>
                    </Tooltip>
                }
                sx={{
                    background: expanded ? "#f5f9ff" : "#ffffff",
                    transition: "background-color 0.2s",
                    "&.MuiAccordionSummary-root": { minHeight: 64 },
                    "&.Mui-expanded": { minHeight: 80 },
                }}
            >
                <Box
                    sx={{
                        width: "100%",
                        display: "grid",
                        gridTemplateColumns: "240px 95px 95px 70px 125px 140px auto",
                        gap: 4,
                        alignItems: "start",
                    }}
                >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                        <Box
                            sx={{
                                backgroundColor: "primary.main",
                                color: "#fff",
                                p: 1,
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                mt: 0.5,
                                flexShrink: 0,
                            }}
                        >
                            <WorkOutlineIcon fontSize="small" />
                        </Box>
                        <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            color="secondary"
                            sx={{
                                wordBreak: "break-word",
                                lineHeight: 1.4,
                            }}
                        >
                            {trip.trip_name}
                        </Typography>
                    </Stack>

                    {/* From Date */}
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            {t("DraftExpenses.tripAccordian.FromDate")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                            {formatDate(trip.from_date)}
                        </Typography>
                    </Stack>

                    {/* To Date */}
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            {t("DraftExpenses.tripAccordian.ToDate")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                            {formatDate(trip.to_date)}
                        </Typography>
                    </Stack>

                    {/* Amount */}
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            {t("DraftExpenses.tripAccordian.Amount")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                            {trip.amount}
                        </Typography>
                    </Stack>

                    {/* Advance Amount */}
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            {t("DraftExpenses.tripAccordian.AdvanceAmount")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                            {trip.advance_amount}
                        </Typography>
                    </Stack>

                    {/* Description */}
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            {t("DraftExpenses.tripAccordian.Description")}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold" noWrap>
                            {trip.description || "N/A"}
                        </Typography>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "flex-end" }}>
                        <ManageDraft data={draftVouchers} tripDeatils={trip} />
                        <AddExpense data={draftVouchers} tripDeatils={trip} />
                        <UpdateTrip trip={trip} onTripUpdated={onTripUpdated} />
                    </Stack>
                </Box>
            </AccordionSummary>

            <Divider sx={{ my: 1 }} />

            <AccordionDetails>
                <VoucherDraftExpenseListTrip data={draftVouchers} tripDeatils={trip} />
            </AccordionDetails>
        </Accordion>
    );
};

export default TripAccordionCard;