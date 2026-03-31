import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import LoadingBackdrop from '../../../../components/Loader/Loader';
import TripDetailsAccordion from './components/TripDetailsAccordion';
import ExpenseTypeSelector from './components/ExpenseTypeSelector';
import FileUploadSection from './components/FileUploadSection';
import CustomAlert from '../../../../components/Alert/CustomAlert';
import DocumentScanBackdrop from '../../../../components/Loader/DocumentScanBackdrop';

interface LocationState {
    trip_data: any;
    tripId: string;
    draftFileData: any[];
    savedFileData: any[];
    tripName?: string;
    comparisonResult?: any;
}

type ExpenseType = 'Trip' | 'Non-Trip' | '';

const UploadInvoice = () => {
    const location = useLocation();
    const state = location.state as LocationState;

    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [expenseType, setExpenseType] = useState<ExpenseType>('');
const [alert, setAlert] = useState<{
    open: boolean;
    type: 'error' | 'success' | 'warning' | 'info';
    message: string;
}>({
    open: false,
    type: 'error',
    message: ''
});
    const [createdTripId, setCreatedTripId] = useState<number>(
        state?.tripId ? parseInt(state.tripId) : 0
    );
    const [createdTripData, setCreatedTripData] = useState<any>(state?.trip_data ?? null);
    const [draftFileData, setDraftFileData] = useState<any[]>(state?.draftFileData ?? []);
    const [savedFileData, setSavedFileData] = useState<any[]>(state?.savedFileData ?? []);
    const [comparisonResult, setComparisonResult] = useState<any>(state?.comparisonResult ?? null);

//    const handleFileUpload = (files: File[]) => {
//     console.log("file upload")
//         setUploadedFiles((prevFiles) => [...prevFiles, ...files]);
//     };
const handleFileUpload = (files: File[]) => {
    const existingFileNames = uploadedFiles.map(f => f.name);

    const duplicateFiles = files.filter(file =>
        existingFileNames.includes(file.name)
    );

    if (duplicateFiles.length > 0) {
        setAlert({
            open: true,
            type: 'error',
            message: `File "${duplicateFiles[0].name}" is already uploaded. Duplicate files are not allowed.`
        });
        return;
    }

    setUploadedFiles(prevFiles => [...prevFiles, ...files]);
};


    const handleFileDelete = (index: number) => {
        setUploadedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    };

    const handleExpenseTypeChange = (type: ExpenseType) => {
        setExpenseType(prev => (prev === type ? '' : type));
    };

    const handleTripSelection = (tripId: number, tripData: any, draftFiles?: any, savedFiles?: any, comparisonResult?:any) => {

        setCreatedTripId(tripId);
        setCreatedTripData(tripData);
        setDraftFileData(draftFiles || []);
        setSavedFileData(savedFiles || []);
        setComparisonResult(comparisonResult || null);
    };

    const handleClearTripSelection = (value: boolean) => {
        if (value) {

            setCreatedTripId(0);
            setCreatedTripData(null);
            setDraftFileData([]);
            setSavedFileData([]);
            setComparisonResult(null);
        }
    };

    return (
        <>
            <DocumentScanBackdrop open={isLoading} />

            <TripDetailsAccordion
                tripData={createdTripData}
                tripId={createdTripId}
                draftFileData={draftFileData}
                savedFileData={savedFileData}
                onClearSelection={handleClearTripSelection}
            />

            <ExpenseTypeSelector
                expenseType={expenseType}
                onExpenseTypeChange={handleExpenseTypeChange}
                onTripSelection={handleTripSelection}
                showSelector={!createdTripId && !createdTripData}
            />

            <FileUploadSection
                expenseType={expenseType}
                uploadedFiles={uploadedFiles}
                onFileUpload={handleFileUpload}
                onFileDelete={handleFileDelete}
                onLoadingChange={setIsLoading}
                draftFileData={draftFileData}
                savedFileData={savedFileData}
                createdTripData={createdTripData}
                createdTripId={createdTripId}
                comparisonResult={comparisonResult}
            />
            <CustomAlert
    open={alert.open}
    type={alert.type}
    message={alert.message}
    onClose={() => setAlert({ ...alert, open: false })}
/>
        </>
    );
};

export default UploadInvoice;
