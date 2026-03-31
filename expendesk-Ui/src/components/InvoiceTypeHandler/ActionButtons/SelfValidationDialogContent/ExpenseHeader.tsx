import React from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
} from '@mui/material';
import {
    CheckCircleOutline as CheckCircle,
    ErrorOutline as AlertCircle,
    Description as FileText,
} from '@mui/icons-material';
import { EligibilityItem } from '../../../../intefaces/EligibilityItem';
import { useTranslation } from 'react-i18next';
import MoneyIcon from '@mui/icons-material/Money';

type ExpenseHeaderProps = {
    data: EligibilityItem[];
};



const ExpenseHeader: React.FC<ExpenseHeaderProps> = ({ data }) => {
    const { t } = useTranslation();
    const totalExpenses = data.reduce((acc, curr) => acc + curr.current_amount, 0);
    const eligibleCount = data.filter((e) => e.eligible).length;
    const ineligibleCount = data.filter((e) => !e.eligible).length;

    return (
        <Grid container spacing={3} mb={2}>
            <Grid item xs={12} md={3} sx={{ mb: '1px' }}>
                <Paper sx={{ p: 2, height: '80px' }}>
                    <Box display="flex" alignItems="center">
                        <MoneyIcon color="primary" />
                        <Box ml={2}>
                            <Typography variant="body2" color="textSecondary">
                                {t("selfValidation.TotalExpenses")}
                            </Typography>
                             <Typography variant="h6">{(totalExpenses).toFixed(2)}</Typography>
                        </Box>
                    </Box>
                </Paper>
            </Grid>
            <Grid item xs={12} md={3}>
                <Paper sx={{ p: 2, height: '80px' }}>
                    <Box display="flex" alignItems="center">
                        <CheckCircle sx={{ color: 'green' }} />
                        <Box ml={2}>
                            <Typography variant="body2" color="textSecondary">
                                {t("selfValidation.EligibleEntries")}
                            </Typography>
                            <Typography variant="h6" color="green">
                                {eligibleCount}
                            </Typography>
                        </Box>
                    </Box>
                </Paper>
            </Grid>
            <Grid item xs={12} md={3}>
                <Paper sx={{ p: 2, height: '80px' }}>
                    <Box display="flex" alignItems="center">
                        <AlertCircle sx={{ color: 'red' }} />
                        <Box ml={2}>
                            <Typography variant="body2" color="textSecondary">
                                {t("selfValidation.ExceededLimit")}
                            </Typography>
                            <Typography variant="h6" color="red">
                                {ineligibleCount}
                            </Typography>
                        </Box>
                    </Box>
                </Paper>
            </Grid>
            <Grid item xs={12} md={3}>
                <Paper sx={{ p: 2, height: '80px' }}>
                    <Box display="flex" alignItems="center">
                        <FileText color="secondary" />
                        <Box ml={2}>
                            <Typography variant="body2" color="textSecondary">
                                {t("selfValidation.TotalEntries")}
                            </Typography>
                            <Typography variant="h6">{data.length}</Typography>
                        </Box>
                    </Box>
                </Paper>
            </Grid>
        </Grid>
    );
};

export default ExpenseHeader;