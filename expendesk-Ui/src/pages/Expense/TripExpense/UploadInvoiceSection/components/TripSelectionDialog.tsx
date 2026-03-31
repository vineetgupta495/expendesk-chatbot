 
import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CustomDialog from '../../../../../components/Dialog/CustomDialog';
import CreateTripDialog from './CreateTripDialog';
import CurrentTripList from './current-trip-list/CurrentTripList';
import { useTranslation } from 'react-i18next';
 
interface TripSelectionDialogProps {
    open: boolean;
    onClose: () => void;
    onTripSelection: (tripId: number, tripData: any, draftFiles?: any, savedFiles?: any, comparisonResult?: any) => void;
    onLoadingStart?: () => void;
    onLoadingEnd?: () => void;
}
 
const TripSelectionDialog = ({
    open,
    onClose,
    onTripSelection,
    onLoadingStart,
    onLoadingEnd,
}: TripSelectionDialogProps) => {
    const { t } = useTranslation();
    const [isCreateTripOpen, setIsCreateTripOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [backSignal, setBackSignal] = useState(0);
    const theme = useTheme();
    const [createTripSource, setCreateTripSource] = useState<'new_trip' | 'update_trip' | null>(null);
    const [selectedTripData, setSelectedTripData] = useState<any>(null);
 
    const handleTripListClose = (tripId: string | number | null, tripData: any, draftFileData?: any, savedFileData?: any, comparisonResult?: any) => {
        const parsedId = typeof tripId === 'string' ? parseInt(tripId, 10) : tripId;
        const finalId = Number.isNaN(parsedId as number) ? 0 : (parsedId as number);
 
        onTripSelection(finalId, tripData, draftFileData, savedFileData, comparisonResult);
        handleClose();
    };
 
    const handleCreateNewTrip = () => {
        setCreateTripSource('new_trip');
        setIsCreateTripOpen(true);
    };
 
    const handleGridEditTrip = (rowData: any) => {
        setCreateTripSource('update_trip');
        setSelectedTripData(rowData);
        setIsCreateTripOpen(true);
    };
    const handleClose = () => {
        // Stop loading when dialog closes
        setLoading(false);
        onLoadingEnd?.();
        onClose();
    };
 
    useEffect(() => {
        if (!open) {
            // Reset loading state when dialog closes
            setLoading(false);
            onLoadingEnd?.();
            return;
        }
 
        // Dialog opened → start loading
        onLoadingStart?.();
        setLoading(true);
    }, [open]);
 
    const handleCreateTripClose = (tripId: string | number | null, tripData: any) => {
        const parsedId = typeof tripId === 'string' ? parseInt(tripId, 10) : tripId;
        const finalId = Number.isNaN(parsedId as number) ? 0 : (parsedId as number);
 
        onTripSelection(finalId, tripData);
        setIsCreateTripOpen(false);
        handleClose();
    };
 
    const handleGoBack = () => {
        setIsCreateTripOpen(false);
        setBackSignal(prev => prev + 1);
    };
 
    return (
        <>
            <CustomDialog
                open={open}
                title={<span style={{ color: theme.palette.primary.main }}>
                    {t('activeTripList.title')}
                </span>}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick') {
                        handleClose(); // Use handleClose instead of onClose
                    }
                }}
                disableEscapeKeyDown
                content={
                    <CurrentTripList
                        isLoading={loading}
                        onClose={handleTripListClose}
                        backSignal={backSignal}
                        onEditTrip={handleGridEditTrip}
                        onLoadingComplete={() => {
                            setLoading(false);
                            onLoadingEnd?.();
                        }}
                    />
                }
                maxWidth="xl"
                actions={
                    <>
                        <Button
                            onClick={handleCreateNewTrip}
                            variant="contained"
                            color="secondary"
                        >
                            {t('activeTripList.button.createNewTrip')}
                        </Button>
                        <Button
                            onClick={handleClose} // Use handleClose instead of onClose
                            variant="outlined"
                            color="primary"
                        >
                            {t('activeTripList.button.cancel')}
                        </Button>
                    </>
                }
            />
 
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
 
export default TripSelectionDialog; 
 