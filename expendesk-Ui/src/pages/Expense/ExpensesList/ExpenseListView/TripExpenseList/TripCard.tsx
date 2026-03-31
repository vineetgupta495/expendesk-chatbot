import { useState, useEffect } from 'react';
import {
    Stack,
    Paper,
    Typography,
    Chip,
    Avatar,
    IconButton,
    Collapse,
    Divider,
    Box,
    ToggleButtonGroup,
    ToggleButton
} from '@mui/material';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { GetVoucherDetailsUnderTrip } from '../../../../../server/api/getVoucherDetailsUnderTrip';
import { TripData } from '../../../../../intefaces/TripDataInterface';
import VoucherDraftExpenseListTrip from './VoucherDraftExpenseListTrip';
import SubmittedVoucherExpenseListTrip from './SubmittedVoucherExpenseListTrip';
import { getVoucherStatusOptions } from '../../../../../config';
import LoadingBackdrop from '../../../../../components/Loader/Loader';
import { useTranslation } from 'react-i18next';
import i18n from '../../../../../i18n';

interface TripCardProps {
    trip: TripData;
    from_dashboard?: string;
    selectedTripId?: string;
    selectedTripName?: string;
}

const TripCard = ({ trip, from_dashboard,selectedTripId,selectedTripName }: TripCardProps) => {
    const [expanded, setExpanded] = useState(false);
    const [voucherStatus, setVoucherStatus] = useState('');
    const [voucherDraftList, setVoucherDraftList] = useState<any[]>([]);
    const [voucherSubmittedList, setVoucherSubmittedList] = useState<any[]>([]);
    const [tripDetails, setTripDetails] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const {t} = useTranslation();
    // console.log("trip", trip);
    // console.log("from_dashboard card", from_dashboard);

    // useEffect(() => {
    //     if (from_dashboard === 'Y') {
    //         handleExpand();
    //     } else {
    //         setExpanded(false);
    //     }
    // }, []); // only on first render

    useEffect(() => {
        if (
          from_dashboard === 'Y' &&
          trip.trip_id === selectedTripId &&
          trip.trip_name === selectedTripName
        ) {
          handleExpand();
        } else {
          setExpanded(false);
        }
      }, []);

    const handleExpand = async () => {
        const newExpanded = !expanded;
        setExpanded(newExpanded);

        if (newExpanded) {
            try {
                setIsLoading(true)
                const response = await GetVoucherDetailsUnderTrip(Number(trip.trip_id));
                const data = response.data;


                if (data?.trip_dto) {
                    setTripDetails(data.trip_dto);
                }

                if (data?.voucher_draft_dto_list?.length > 0) {
                    setVoucherDraftList(data.voucher_draft_dto_list);
                    setVoucherStatus('needs_review');
                }
                if (Array.isArray(data?.voucher_dto_list)) {
                    const submittedVouchers = data.voucher_dto_list.filter(
                        (item: any) => item.expense_status === 'S'
                    );
                    if (submittedVouchers.length > 0) {
                        setVoucherSubmittedList(submittedVouchers);
                        setVoucherStatus('submitted');
                    }
                }
                setIsLoading(false)

            } catch (error) {
                setIsLoading(false)
                console.error(`Error fetching voucher details for trip ${trip.trip_id}:`, error);
            }
        }
    };

    const handleStatusChange = (
        event: React.MouseEvent<HTMLElement>,
        newStatus: string
    ) => {
        if (newStatus !== null) {
            setVoucherStatus(newStatus);
        }
    };

    const renderComponentByStatus = (status: string) => {
        switch (status) {
            case 'needs_review':
                return <VoucherDraftExpenseListTrip data={voucherDraftList} tripDeatils={tripDetails} />;
            case 'submitted':
                return <SubmittedVoucherExpenseListTrip data={voucherSubmittedList} tripDeatils={tripDetails} />;
            default:
                return null;
        }
    };
  const voucherStatusOptions = getVoucherStatusOptions(t);
    return (
        <Paper
            sx={{
                p: 0.75,
                mb: 2,
                mt: 1.25,
                boxShadow: 3,
                borderRadius: 2,
                transition: '0.3s',
                '&:hover': {
                    boxShadow: 6,
                    transform: 'scale(1.01)',
                },
            }}
        >
            <Stack direction="row" spacing={4} alignItems="center" flexWrap="wrap">
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <TravelExploreIcon />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {trip.trip_name}
                    </Typography>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                    <strong>{t("expenseSubmission.tripdata.JourneyStart")}:</strong> {trip.from_date}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    <strong>{t("expenseSubmission.tripdata.JourneyEnd")}:</strong> {trip.to_date}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    {/* <strong>{t("expenseSubmission.tripdata.TotalAmount")}:</strong> ₹{trip.amount} */}
                    <strong>{t("expenseSubmission.tripdata.TotalAmount")}:</strong> {trip.amount}
                </Typography>

                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" dir={i18n.dir()}  >
                    
                    <Typography variant="body2" color="text.secondary" dir="auto">
                        <strong>{t("expenseSubmission.tripdata.ProjectCode")}:</strong>
                    </Typography>
                    {trip.project_id?.length ? (
                        // <Stack direction="row" spacing={1} flexWrap="wrap">
                            trip.project_id.map((code: string, i: number) => (
                                <Chip key={i} label={code} color="secondary" size="small" />
                            ))
                        // </Stack>
                    ) : (
                          <Chip label="NA" variant="outlined" size="small" />
                    )}
                </Stack>

                <IconButton
                    onClick={handleExpand}
                    sx={{
                        ml: 'auto',
                        transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease',
                    }}
                >
                    <ExpandMoreIcon />
                </IconButton>
            </Stack>

            <Collapse in={expanded}>
                <Divider sx={{ my: 2 }} />

                {(voucherDraftList.length > 0 || voucherSubmittedList.length > 0) ? (
                    <Box>
                        <Stack direction="row" alignItems="center" spacing={2} sx={{ flexWrap: 'wrap', mb: 2 }}>
                            <Typography variant="subtitle1" sx={{ mb: 2 }}>
                               {t("expenseSubmission.FilterbyVoucherStatus")}:
                            </Typography>
                            <ToggleButtonGroup
                                value={voucherStatus}
                                exclusive
                                onChange={handleStatusChange}
                                aria-label="voucher status"
                                sx={{
                                    mb: 2,
                                    flexWrap: 'wrap',
                                    gap: 1,
                                }}
                            >
                                {voucherStatusOptions.map((option) => (
                                    <ToggleButton
                                        key={option.value}
                                        value={option.value}
                                        sx={{
                                            borderRadius: '20px',
                                            textTransform: 'none',
                                            paddingX: 2,
                                            paddingY: 0.5,
                                            fontWeight: 'bold',
                                            borderColor: 'primary.main',
                                            '&.Mui-selected': {
                                                backgroundColor: 'primary.main',
                                                color: '#fff',
                                            },
                                            '&.Mui-selected:hover': {
                                                backgroundColor: 'primary.customShades.800',
                                            },
                                            '&:hover': {
                                                backgroundColor: 'primary.customShades.800',
                                                color: '#fff',
                                            },
                                        }}
                                    >
                                        {option.label}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>

                        </Stack>

                        <Box>{renderComponentByStatus(voucherStatus)}</Box>
                    </Box>
                ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', px: 1 }}>
                       Loading...
                    </Typography>
                    // <LoadingBackdrop open={isLoading} />
                )}
            </Collapse>
        </Paper>
    );
};

export default TripCard;
