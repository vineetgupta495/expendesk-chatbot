import React, { useState } from 'react';
import { Card, CardContent } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { authService } from '../../../../services/api';
import { GetDraftTrip } from '../../../../server/api/getDraftTrip';
import { Trip } from '../../../../intefaces/TripListInterface';
import { useNavigate } from 'react-router-dom';
import StatusCardContent from './StatusCardContent';
import StatusCardHeader from './StatusCardHeader';
import { getStatusIconAndColor } from '../../../../components/Dashboard/statusColour';
import ChooseTripDialog from './ChooseTripDialog';
import { GetSubmittedTrip } from '../../../../server/api/getSubmittedTrip';
import { ApproverDashboardCardData } from '../../../../intefaces/ApproverSummaryInterface';

export interface Status {
    status: string;
    trip?: number;
    voucher: number;
    amount: number;
    expense_status?: string;

}

const StatusCard = ({ status, isTrip, originalStatus, }: { status: ApproverDashboardCardData; isTrip: boolean, originalStatus?: string; }) => {
    const theme = useTheme();
    const statusKey = originalStatus || status.status;
    const { icon, color, gradient } = getStatusIconAndColor(statusKey, theme);
    const [trips, setTrips] = useState<Trip[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const navigate = useNavigate();
    const employeeId = Number.parseInt(authService.getEmployeeId()?.toString() || "0", 10);
    const handleTripClick = () => {
        const trips = status.trips ?? [];

        if (trips.length === 0) {
            setOpenDialog(false);
            return;
        }

        setTrips(
            trips.map(trip => ({
                id: trip.trip_id ?? "",
                ...trip,
            }))
        );

        setOpenDialog(true);
    };

    const handleVoucherClick = () => {
        if (originalStatus === "Partially Approved") {
            return;
        }
        if (originalStatus === "Pending" || originalStatus === "In Workflow") {
            navigate('/Approverdashboard/approver/pending-list', {
                state: { type: "non-trip" }
            });
            return;
        }
        navigate('/Approverdashboard/approver/report', {
            state: {
                status: originalStatus,
                type: "non-trip"
            }
        });
    };
    return (
        <Card
            variant="outlined"
            sx={{
                position: "relative",
                borderRadius: 4,
                border: "1px solid #e0e0e0",
                backgroundColor: "#fff",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                transition: "all 0.2s ease",
                overflow: "hidden",
                "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
                },
                "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "5px",
                    background: gradient,
                },
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
            }}
        >
            <StatusCardHeader color={color} icon={icon} status={status.status} />
            <CardContent sx={{ p: 1 }}>
                <StatusCardContent
                    isTrip={isTrip}
                    status={status}
                    onTripClick={handleTripClick}
                    onVoucherClick={handleVoucherClick}
                    color={color}
                >
                    <ChooseTripDialog
                        open={openDialog}
                        onClose={() => setOpenDialog(false)}
                        trips={trips}
                        titleColor={theme.palette.primary.main}
                        originalStatus={originalStatus}
                        loginEmployeeId={employeeId} // 👈 Pass login employee ID
                    />
                </StatusCardContent>
            </CardContent>
        </Card>
    );
};

export default StatusCard;
