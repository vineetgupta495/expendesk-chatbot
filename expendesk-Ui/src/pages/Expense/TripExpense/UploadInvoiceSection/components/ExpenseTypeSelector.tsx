import { Box, Typography, Grid } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MainCard from '../../../../../components/MainCard/MainCard';
import ExpenseTypeCard from '../../../../../components/MainCard/ExpenseTypeCard';
import CardTravelIcon from "@mui/icons-material/CardTravel";
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import TripSelectionDialog from './TripSelectionDialog';
import { useTranslation } from 'react-i18next';
import LoadingBackdrop from '../../../../../components/Loader/Loader';
import React from 'react';

type ExpenseType = 'Trip' | 'Non-Trip' | '';

interface ExpenseTypeSelectorProps {
    expenseType: ExpenseType;
    onExpenseTypeChange: (type: ExpenseType) => void;
    onTripSelection: (tripId: number, tripData: any, draftFiles?: any, savedFiles?: any) => void;
    showSelector: boolean;
}

const ExpenseTypeSelector = ({
    expenseType,
    onExpenseTypeChange,
    onTripSelection,
    showSelector
}: ExpenseTypeSelectorProps) => {
    const theme = useTheme();
    const { t } = useTranslation();
    const [tripDialogLoading, setTripDialogLoading] = React.useState(false);
    if (!showSelector) return null;

    return (
        <MainCard
            style={{ marginBottom: "10px" }}
            title={
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Typography
                        variant="subtitle1"
                        component="span"
                        sx={{ fontWeight: "500px" }}
                        color="primary"
                    >
                        <b>{t('expenseSelector.title')}</b>
                    </Typography>
                </Box>
            }
        >
            <Box sx={{ p: 1, backgroundColor: theme.palette.secondary.light, mb: 1 }}>
                <Grid container spacing={2} justifyContent="center">
                    <Grid item xs={12} sm={6} md={5} lg={5}>
                        <ExpenseTypeCard
                            label={t('expenseSelector.trip.label')}
                            description={t('expenseSelector.trip.description')}
                            icon={<CardTravelIcon sx={{ mr: 1.5, color: '#1976d2' }} />}
                            selected={expenseType === 'Trip'}
                            onClick={() => onExpenseTypeChange('Trip')}
                        />

                        <TripSelectionDialog
                            open={expenseType === 'Trip'}
                            onClose={() => onExpenseTypeChange('')}
                            onTripSelection={onTripSelection}
                            onLoadingStart={() => setTripDialogLoading(true)}
                            onLoadingEnd={() => setTripDialogLoading(false)}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={5} lg={5}>
                        <ExpenseTypeCard
                            label={t('expenseSelector.nonTrip.label')}
                            description={t('expenseSelector.nonTrip.description')} icon={<BusinessCenterIcon sx={{ mr: 1.5, color: '#1976d2' }} />}
                            selected={expenseType === 'Non-Trip'}
                            onClick={() => onExpenseTypeChange('Non-Trip')}
                        />
                        <LoadingBackdrop open={tripDialogLoading} />
                    </Grid>
                </Grid>
            </Box>
        </MainCard>
    );
};

export default ExpenseTypeSelector;