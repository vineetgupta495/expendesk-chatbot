import {
    Box,
    Paper,
    Stack,
    Typography
} from '@mui/material';
import { useState, useEffect } from 'react';
import TripNonTripToogle from './TripNonTripToogle';
import { useLocation } from "react-router-dom";
import CreateTripDialog from '../Expense/TripExpense/UploadInvoiceSection/components/CreateTripDialog';
import NontripVoucherDraftExpenseList from './NonTripTable';
import TripAccordionList from './TripAccordionList';
import { useTranslation } from 'react-i18next';


const DraftExpense = () => {
    const location = useLocation();
    const state = location.state;
    const { t } = useTranslation();
    const getInitialTripStatus = (): 'trip' | 'non-trip' => {
        if (state?.trip_type === 'non-trip') return 'non-trip';
        if (state?.from_trip_selection || state?.trip_id) return 'trip';
        return 'trip';
    };

    const [currentTripStatus, setCurrentTripStatus] = useState<'trip' | 'non-trip'>(getInitialTripStatus());
    const [createTripSource, setCreateTripSource] = useState<'new_trip' | 'update_trip' | null>(null);
    const [selectedTripData, setSelectedTripData] = useState<any>(null);
    const [isCreateTripOpen, setIsCreateTripOpen] = useState(false);
    const [backSignal, setBackSignal] = useState(0);

    useEffect(() => {
        if (state?.from_trip_selection && state?.trip_type) {
            setCurrentTripStatus(state.trip_type);
        } else if (state?.trip_id) {
            setCurrentTripStatus('trip');
        } else if (state?.trip_type) {
            setCurrentTripStatus(state.trip_type);
        }
    }, [state?.from_trip_selection, state?.trip_type, state?.trip_id]);

    const handleTripStatusChange = (status: 'trip' | 'non-trip') => {
        setCurrentTripStatus(status);
        console.log('Trip status changed to:', status);
        if (state?.from_trip_selection) {
            window.history.replaceState({}, '', location.pathname);
        }
    };

    const handleGoBack = () => {
        setIsCreateTripOpen(false);
        setBackSignal(prev => prev + 1);
    };

    const handleCreateTripClose = (tripId: string | number | null, tripData: any) => {
        const parsedId = typeof tripId === 'string' ? parseInt(tripId, 10) : tripId;
        const finalId = Number.isNaN(parsedId as number) ? 0 : (parsedId as number);
        setIsCreateTripOpen(false);
    
        setBackSignal(prev => prev + 1);
    };

    return (
        <>
            <Box>
                <Paper sx={{ p: 3, minHeight: '60vh' }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                        <Typography variant="h6" gutterBottom>
                            {t("DraftExpenses.DraftExpenses")}
                        </Typography>
                        <TripNonTripToogle 
                            onTripStatusChange={handleTripStatusChange}
                            initialValue={currentTripStatus}
                        />
                    </Stack>

                    <Box sx={{ mt: 2 }}>
                        {currentTripStatus === 'trip' ? (
                            <TripAccordionList 
                                key={state?.trip_id} 
                            />
                        ) : (
                            <NontripVoucherDraftExpenseList />
                        )}
                    </Box>
                </Paper>
            </Box>

            <CreateTripDialog
                open={isCreateTripOpen}
                onClose={() => setIsCreateTripOpen(false)}
                onGoBack={handleGoBack}
                backSignal={backSignal}
                onTripCreated={handleCreateTripClose}
                createTripSource={createTripSource}
                selectedTripData={selectedTripData}
            />
        </>
    );
};

export default DraftExpense;
