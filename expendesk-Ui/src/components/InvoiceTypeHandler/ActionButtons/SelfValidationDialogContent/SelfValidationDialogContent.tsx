import React, { useState, useMemo } from 'react';
import { Box } from '@mui/material';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import CustomAlert from '../../../Alert/CustomAlert';
import DirectSaveHandler from '../Submit/SubmitFromEligibility';
import ExpenseHeaderAndTable from './ExpenseHeaderAndTable';
import ExpenseActionButtons from './ExpenseActionButtons';
import { EligibilityItem } from '../../../../intefaces/EligibilityItem';
import { InvoiceFIlter } from '../../../../intefaces/InvoiceDateCategoryFilterInterface';
import { TripData } from '../../../../intefaces/TripDataInterface';
import LoadingBackdrop from '../../../Loader/Loader';

export type AlertData = {
    open: boolean;
    type: 'success' | 'error';
    message: string;
};

type Props = {
    data: EligibilityItem[];
    onClose: () => void;
    source: 'submit' | 'self' | null;
    currentData: VoucherExtractedData[];
    onAlert?: (type: 'success' | 'error', message: string) => void;
    onVoucherClick: (vouchers: VoucherExtractedData[]) => void;
    onLiquorVoucherClick: (liquorVouchers: VoucherExtractedData[]) => void;
    onDuplicateVoucherClick: (duplicateVouchers: VoucherExtractedData[]) => void;
    onFilterCriteriaChange: (criteria: InvoiceFIlter) => void;
    tripData?: TripData;
    onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
    onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;
};

const SelfValidationDialogContent: React.FC<Props> = ({
    data,
    onClose,
    source,
    currentData,
    onAlert,
    onVoucherClick,
    onLiquorVoucherClick,
    onFilterCriteriaChange,
    onDuplicateVoucherClick,
    tripData,
    onEligibilityCheckResponse,
    onDraftSaved,
}) => {
    const [selectedDate, setSelectedDate] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [alert, setAlert] = useState<AlertData>({
        open: false,
        type: 'success',
        message: '',
    });
    const [submittedAPICall, setSubmittedAPICall] = useState(false);
    const [updatedExpenseData, setUpdatedExpenseData] = useState<EligibilityItem[]>([]);
    const [overallRemarks, setOverallRemarks] = useState('');
    const [isLoading, setIsLoading] = useState(false); // 🔹 loader state

    const handleSubmit = () => {
        setIsLoading(true); // 🔹 show loader
        setSubmittedAPICall(true);
    };

    const handleAlert = (type: 'success' | 'error', message: string) => {
        const alertData = { open: true, type, message };
        setAlert(alertData);
        setSubmittedAPICall(false);
        setIsLoading(false); // 🔹 hide loader
        onClose();

        if (onAlert) {
            onAlert(type, message);
        }
    };

    const submitDisabled = useMemo(() => {
        if (source !== 'submit') return false;
        return updatedExpenseData.some(item => item.eligible === false && !item.remarks?.trim());
    }, [updatedExpenseData, source]);

    return (
        <>
            <Box sx={{ backgroundColor: '#f9fafb' }}>
                <ExpenseHeaderAndTable
                    data={data}
                    selectedDate={selectedDate}
                    selectedCategory={selectedCategory}
                    source={source}
                    onVoucherClick={onVoucherClick}
                    onLiquorVoucherClick={onLiquorVoucherClick}
                    onDuplicateVoucherClick={onDuplicateVoucherClick}
                    onFilterCriteriaChange={onFilterCriteriaChange}
                    onDataUpdate={setUpdatedExpenseData}
                    onEligibilityCheckResponse={onEligibilityCheckResponse}
                    onDraftSaved={onDraftSaved}
                />

                <ExpenseActionButtons
                    source={source}
                    onClose={onClose}
                    onSubmit={handleSubmit}
                    setOverallRemarks={setOverallRemarks}
                    overallRemarks={overallRemarks}
                    submitDisabled={submitDisabled}
                />
            </Box>

            {submittedAPICall && (
                <DirectSaveHandler
                    currentData={currentData}
                    data={data}
                    tripData={tripData}
                    onAlert={handleAlert}
                    overallRemarks={overallRemarks}
                    onComplete={() => {
                        setSubmittedAPICall(false);
                        setIsLoading(false); // 🔹 hide loader after complete
                        onClose();
                    }}
                />
            )}

            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ ...alert, open: false })}
            />

            {/* 🔹 Loader Component */}
            <LoadingBackdrop open={isLoading} />
        </>
    );
};

export default SelfValidationDialogContent;
