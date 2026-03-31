import React, { useState } from 'react';
import { Box, Button, Typography, TextField, Tooltip } from '@mui/material';
import SubmissionConfirmationDialog from '../Submit/SubmissionConfirmationDialog';
import { useTranslation } from 'react-i18next';

type ExpenseActionButtonsProps = {
    source: 'submit' | 'self' | null;
    onClose: () => void;
    onSubmit: () => void;
    setOverallRemarks: (value: string) => void;
    overallRemarks?: string; 
    submitDisabled?: boolean;
};

const ExpenseActionButtons: React.FC<ExpenseActionButtonsProps> = ({
    source,
    onClose,
    onSubmit,
    setOverallRemarks,
    overallRemarks,
    submitDisabled


}) => {
    const {t} =useTranslation();
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const handleConfirmSubmit = () => {
        setConfirmDialogOpen(false);
        onSubmit();
    };

    const handleCancelSubmit = () => {
        setConfirmDialogOpen(false);
    };
    if (source === 'self') {
        return (
            <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
                <Button variant="contained" onClick={onClose}>
                  { t("selfValidation.table.Close")}
                </Button>
            </Box>
        );
    }

    if (source === 'submit') {
        return (
            <Box mt={2}>
                <Typography color="error" mb={2}>
                   { t("selfValidation.EligibilityViolationFound!!")}
                </Typography>

                <Box my={2} display="flex" alignItems="center" gap={2}>
                    {/* Remarks Input */}
                    <Box flex={1}>
                        <Typography variant="subtitle1" gutterBottom>
                            { t("selfValidation.OverallTripRemarks")}
                        </Typography>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder={ t("selfValidation.Enterremarksabouttheoveralltriphere")}
                            value={overallRemarks}
                            onChange={(e) => setOverallRemarks(e.target.value)}
                        />
                    </Box>

                    {/* Buttons */}
                    <Box display="flex" gap={1} alignItems="flex-end" pt={4}>
                        <Button variant="contained" onClick={onClose}>
                            { t("common.Back")}
                        </Button>
                        <Tooltip 
                            title={submitDisabled ? t("selfValidation.PleaseaddexplanationforEligibilityViolationstoEnableSubmitButton") : ""}
                            arrow
                            >
                            <span>
                                <Button
                                variant="contained"
                                color="primary"
                                onClick={() => setConfirmDialogOpen(true)}
                                disabled={submitDisabled}
                                >
                                { t("selfValidation.SubmitAnyway")}
                                </Button>
                            </span>
                            </Tooltip>

                    </Box>
                    <SubmissionConfirmationDialog
                        open={confirmDialogOpen}
                        onConfirm={handleConfirmSubmit}
                        onCancel={handleCancelSubmit}
                    />
                </Box>

            </Box>
        );
    }

    return null;
};

export default ExpenseActionButtons;