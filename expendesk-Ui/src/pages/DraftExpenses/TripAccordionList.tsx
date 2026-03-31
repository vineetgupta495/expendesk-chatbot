import React, { useEffect, useState } from "react";
import { CircularProgress, Box, Typography, Button } from "@mui/material";
import TripAccordionCard from "./TripAccordion";
import { GetDraftTrip } from "../../server/api/getDraftTrip";
import { authService } from "../../services/api";
import { Trip } from "../../intefaces/TripListInterface";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LoadingBackdrop from "../../components/Loader/Loader";

const TripAccordionList: React.FC = () => {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);
    const [filteredTripId, setFilteredTripId] = useState<string | null>(null);
    const [accordionLoading, setAccordionLoading] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const state: any = location.state;
    const { t } = useTranslation();
    useEffect(() => {
        const employeeId = parseInt(
            authService.getEmployeeId()?.toString() || "0",
            10
        );

        GetDraftTrip(employeeId)
            .then((res) => {
                setTrips(res.data);
                if (state?.trip_id) {
                    setFilteredTripId(String(state.trip_id));
                }
            })
            .catch((err) => {
                console.error("Error fetching trips:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [state?.trip_id]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" mt={5}>
                <LoadingBackdrop open={loading} />
            </Box>
        );
    }

    if (!trips.length) {
        return (
            <Box
                sx={{
                    height: 200,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px dashed",
                    borderColor: "grey.400",
                    borderRadius: 2,
                    bgcolor: "grey.50",
                    color: "text.secondary",
                    gap: 1,
                    mt: 2
                }}
            >
                <Typography variant="h6" color="text.primary">
                    {t("DraftExpenses.Notripsfound")}
                </Typography>
            </Box>

        );
    }

    const tripsToRender = filteredTripId
        ? trips.filter((trip) => String(trip.trip_id) === filteredTripId)
        : trips;

    const handleShowAllTrips = () => {
        setFilteredTripId(null);
        navigate(location.pathname, { replace: true, state: {} });
    };

    return (
        <Box>
            {tripsToRender.map((trip) => (
                <TripAccordionCard
                    key={trip.trip_id}
                    trip={trip}
                    defaultExpanded={!!filteredTripId}
                    onExpandStart={() => setAccordionLoading(true)}
                    onExpandEnd={() => setAccordionLoading(false)}
                    onTripUpdated={async () => {
                        try {
                            setAccordionLoading(true);
                            const employeeId = Number(authService.getEmployeeId());
                            const res = await GetDraftTrip(employeeId);
                            setTrips(res.data);
                        } finally {
                            setAccordionLoading(false);
                        }
                    }}
                />
            ))}


            {filteredTripId && trips.length > 1 && (
                <Box textAlign="center" mt={3}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleShowAllTrips}
                        sx={{
                            borderRadius: "20px",
                            paddingX: 4,
                            paddingY: 1.5,
                            textTransform: "none",
                            fontWeight: 600,
                            boxShadow: 3,
                        }}
                    >
                        {t("DraftExpenses.ShowAllTrips")}
                    </Button>
                </Box>
            )}
            <LoadingBackdrop open={accordionLoading} />
        </Box>
    );
};

export default TripAccordionList;