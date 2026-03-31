import React, { useState, useEffect, useMemo } from "react";
import { Box, Typography, Button } from "@mui/material";
import CustomAlert from "../Alert/CustomAlert";
import { useTheme } from '@mui/material/styles';
import InvoiceFormRenderer from "./InvoiceRender";
import EligibilityCheckDialog from "./ActionButtons/EligibilityCheckDialog";
import NavigationComponent from "./NavigationComponent";
import ActionButtonsComponent from "./ActionButtonsComponent";
import InvoiceFilterContainer from "./InvoiceFilter/InvoiceFilter";
import WithoutInvoiceExpensesButton from "./WithoutInvoiceExpensesButton";
import { QueryItem } from "../../pages/Dashboard/components/QueryViewer";
import ApproverActionButtons from "./ApproverActionButtons";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../intefaces/DateRangeInterface";
import { TripData } from "../../intefaces/TripDataInterface";
import { useVoucherValidation } from "./ActionButtons/hooks/useVoucherValidation";
import { useAlertHandlers } from "../../pages/Admin/EmployeeCreation/hooks/useAlertHandlers";
import { useInvoiceNavigation } from "./hooks/useInvoiceNavigation";
import { useInvoiceFiltering } from "./hooks/useInvoiceFiltering";
import { useVoucherOperations } from "./hooks/useVoucherOperations";
import { sortByInvoiceDateDesc } from "../../components/utis/dateParsingmethod";
import CustomDialog from "../Dialog/CustomDialog";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
interface InvoiceTypeHandlerProps {
  stateData: VoucherExtractedData[];
  isComingFromReviewed?: boolean;
  DateRangeConfig: DateRangeConfig;
  isDisableActionButtons: boolean;
  tripData?: TripData;
  from?: 'ApprovervoucherView' | 'other';
  showfilterbar?: boolean;
  showNavigation?: boolean;
  fromSentBack?: boolean;
  showBasicFieldsOnly?: boolean;
  tripId?: number;
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  onResubmitSuccess?: () => void;
  fromApprover?: boolean;
  fromApproverSentBack?: boolean;
  comparisonResult?: any;
  addedBlankVoucherWithDraft?: boolean;
}

const InvoiceTypeHandler: React.FC<InvoiceTypeHandlerProps> = ({
  stateData,
  isComingFromReviewed = false,
  DateRangeConfig,
  isDisableActionButtons,
  tripData,
  from,
  showfilterbar = true,
  showNavigation = true,
  fromSentBack,
  showBasicFieldsOnly = false,
  tripId,
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  onResubmitSuccess,
  fromApprover,
  fromApproverSentBack,
  comparisonResult,
  addedBlankVoucherWithDraft = false,
}) => {
  const theme = useTheme();

  const [currentData, setCurrentData] = useState(stateData);
  const [isValidationDialogOpen, setIsValidationDialogOpen] = useState(false);
  const [validationResponse, setValidationResponse] = useState<any[]>([]);
  const [eligibilityCheckSource, setEligibilityCheckSource] = useState<'submit' | 'self' | null>(null);

  const [alert, setAlert] = useState<{ open: boolean; type: 'success' | 'error'; message: string }>({
    open: false,
    type: 'success',
    message: '',
  });

  // ✅ FIXED: merge incoming stateData into currentData, never replace
  // This prevents losing existing vouchers when stateData prop updates
  // with only a subset (e.g. only the newly uploaded file)
  useEffect(() => {
    if (!stateData || stateData.length === 0) return;

    setCurrentData((prev) => {
      const prevIds = new Set(prev.map((v) => v.voucher_id));

      // Find genuinely new vouchers not already in currentData
      const brandNew = stateData.filter((v) => !prevIds.has(v.voucher_id));

      if (brandNew.length === 0) {
        // No new vouchers — check if any existing ones have been updated
        const hasUpdates = stateData.some((v) => {
          const existing = prev.find((p) => p.voucher_id === v.voucher_id);
          return existing && JSON.stringify(existing) !== JSON.stringify(v);
        });

        if (!hasUpdates) return prev; // nothing changed, keep as-is

        // ✅ Apply updates to existing items without removing others
        return prev.map((p) => {
          const updated = stateData.find((v) => v.voucher_id === p.voucher_id);
          return updated ?? p;
        });
      }

      // ✅ Append brand new vouchers to existing list — never replace
      return sortByInvoiceDateDesc([...prev, ...brandNew]) as VoucherExtractedData[];
    });
  }, [stateData]);

  const { handleAlert, closeAlert } = useAlertHandlers(setAlert);
  const { validateAllVouchers, checkValidation } = useVoucherValidation(currentData, DateRangeConfig);

  const {
    filteredData,
    setFilteredData,
    setIsFiltered,
    isFiltered,
    filterCriteria,
    handleFilterCriteriaChange,
    filterByVouchers,
    handleClearFilter,
    handleSearchResponse,
  } = useInvoiceFiltering(currentData);

  const {
    currentIndex,
    setCurrentIndex,
    currentFormData,
    setCurrentFormData,
    handleNext,
    handlePrevious,
  } = useInvoiceNavigation(filteredData);

  useEffect(() => {
    if (filteredData.length > 0 && isFiltered) {
      setCurrentIndex(0);
      setCurrentFormData(filteredData[0]);
    }
    if (addedBlankVoucherWithDraft == true) {
      setCurrentIndex(filteredData.length - 1);
      setCurrentFormData(filteredData[filteredData.length - 1]);
    }
  }, [isFiltered, addedBlankVoucherWithDraft]);

  useEffect(() => {
    if (currentIndex >= filteredData.length && filteredData.length > 0) {
      setCurrentIndex(filteredData.length - 1);
      setCurrentFormData(filteredData[filteredData.length - 1]);
    }
  }, [filteredData.length]);

  const {
    sendBackClaimed,
    handleClaimedAmountChange,
    handleVoucherSaved,
    handleFormDataChange,
    handleDataUpdate,
    handleWithoutInvoiceExpenses,
    updateCurrentDataWithDrafts,
    limitDialogOpen,
    setLimitDialogOpen
  } = useVoucherOperations({
    currentData,
    setCurrentData,
    filteredData,
    setFilteredData,
    isFiltered,
    currentIndex,
    setCurrentIndex,
    currentFormData,
    setCurrentFormData,
    tripId,
    tripData,
    handleAlert,
    setIsValidationDialogOpen,
    DateRangeConfig,
  });

  // Computed value (specific to component)
  const currentComparisonResult = useMemo(() => {
    if (!currentFormData || !comparisonResult) return null;
    return comparisonResult.find((item: any) => item.voucher_id === currentFormData.voucher_id);
  }, [currentFormData, comparisonResult]);

  // Handlers (adapted from hooks)
  const handleEligibilityCheckResponse = (response: any, source: 'submit' | 'self') => {
    if (!response.error) {
      setValidationResponse(response.data);
      setEligibilityCheckSource(source);
      setIsValidationDialogOpen(true);
    }
  };

  const handleVoucherClick = (vouchers: VoucherExtractedData[]) => {
    setIsValidationDialogOpen(false);
    filterByVouchers(currentData, vouchers);
  };
  const handleLiquorVoucherClick = (liquorVouchers: VoucherExtractedData[]) => {
    setIsValidationDialogOpen(false);
    filterByVouchers(currentData, liquorVouchers);
  };
  const handleDuplicateVoucherClick = (duplicateVouchers: VoucherExtractedData[]) => {
    setIsValidationDialogOpen(false);
    filterByVouchers(currentData, duplicateVouchers);
  };

  const shouldShowSubmitValidation = () => {
    if (!tripData) return true;
    if (!tripData.to_date) return true;
    const [year, month, day] = tripData.to_date.split("-").map(Number);
    const tripEndDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return tripEndDate <= today;
  };

  return (
    <>
      <div style={{ padding: "5px", backgroundColor: theme.palette.secondary.light }}>
        {filteredData.length === 0 ? (
          <p>No data found</p>
        ) : (
          <>
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              top: 0,
              zIndex: 1000,
              gap: 1,
              position: 'relative'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {showNavigation && (
                  <NavigationComponent
                    currentIndex={currentIndex}
                    totalItems={filteredData.length}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                  />
                )}
                {showNavigation && (
                  <WithoutInvoiceExpensesButton
                    onClick={handleWithoutInvoiceExpenses}
                    disabled={isDisableActionButtons}
                  />
                )}
              </Box>

              <ApproverActionButtons
                isDisableActionButtons={isDisableActionButtons}
                fromApproverSentBack={fromApproverSentBack}
                currentData={currentData}
                currentIndex={currentIndex}
                queries={queries || []}
                answer={answer || ""}
                onAnswerChange={onAnswerChange || (() => { })}
                onResubmitSuccess={onResubmitSuccess || (() => { })}
              />

              <ActionButtonsComponent
                currentData={currentData}
                currentIndex={currentIndex}
                DateRangeConfig={DateRangeConfig}
                isDisableActionButtons={isDisableActionButtons}
                isEligibleForSubmission={shouldShowSubmitValidation()}
                onAlert={handleAlert}
                sendBackClaimed={sendBackClaimed}
                onDraftSaved={(responses) => {
                  const updatedData = updateCurrentDataWithDrafts(currentData, responses);
                  setCurrentData(updatedData);
                  if (isFiltered) {
                    const newFilteredData = updatedData.filter(item =>
                      filteredData.some(filtered => filtered.voucher_id === item.voucher_id)
                    );
                    setFilteredData(newFilteredData);
                  } else {
                    setFilteredData(updatedData);
                  }
                  if (currentFormData) {
                    const updatedCurrentForm = updatedData.find(item => item.voucher_id === currentFormData.voucher_id);
                    if (updatedCurrentForm) {
                      setCurrentFormData(updatedCurrentForm);
                    }
                  }
                }}
                onEligibilityCheckResponse={handleEligibilityCheckResponse}
                onDataUpdate={handleDataUpdate}
                tripData={tripData}
                fromSentBack={fromSentBack}
                queries={queries}
                answer={answer}
                onResubmitSuccess={onResubmitSuccess}
              />
            </Box>
            {showfilterbar && (
              <InvoiceFilterContainer
                isVisible={true}
                onClearFilter={() => handleClearFilter(currentData)}
                filterCriteria={filterCriteria}
                currentData={currentData}
                onAlert={handleAlert}
                DateRangeConfig={DateRangeConfig}
                onSearchResponse={handleSearchResponse}
              />
            )}

            {currentFormData && (
              <InvoiceFormRenderer
                formData={currentFormData}
                currentComparisonResult={currentComparisonResult}
                isComingFromReviewed={isComingFromReviewed}
                onVoucherSaved={handleVoucherSaved}
                onFormDataChange={handleFormDataChange}
                DateRangeConfig={DateRangeConfig}
                from={from}
                fromSentBack={fromSentBack}
                showBasicFieldsOnly={showBasicFieldsOnly}
                sendBackClaimed={sendBackClaimed}
                handleClaimedAmountChange={handleClaimedAmountChange}
                queries={queries}
                queriesPrev={queriesPrev}
                tripName={tripName}
                answer={answer}
                onAnswerChange={onAnswerChange}
                isQueryFetchComplete={isQueryFetchComplete}
                onSend={onSend}
                fromSubmitter={fromSubmitter}
                fromApprover={fromApprover}
                fromApproverSentBack={fromApproverSentBack}
              />
            )}
          </>
        )}
      </div>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={closeAlert}
      />

      <EligibilityCheckDialog
        open={isValidationDialogOpen}
        onClose={() => {
          setIsValidationDialogOpen(false);
          setFilteredData(currentData);
          setIsFiltered(false);
        }}
        onEligibilityCheckResponse={handleEligibilityCheckResponse}
        validationResponse={validationResponse}
        source={eligibilityCheckSource}
        currentData={currentData}
        onAlert={handleAlert}
        onVoucherClick={handleVoucherClick}
        onLiquorVoucherClick={handleLiquorVoucherClick}
        onFilterCriteriaChange={handleFilterCriteriaChange}
        onDuplicateVoucherClick={handleDuplicateVoucherClick}
        tripData={tripData}
        onDraftSaved={(responses: any) => {
          const updatedData = updateCurrentDataWithDrafts(currentData, responses);
          setCurrentData(updatedData);
          if (isFiltered) {
            const newFilteredData = updatedData.filter(item =>
              filteredData.some(filtered => filtered.voucher_id === item.voucher_id)
            );
            setFilteredData(newFilteredData);
          } else {
            setFilteredData(updatedData);
          }
          if (currentFormData) {
            const updatedCurrentForm = updatedData.find(item => item.voucher_id === currentFormData.voucher_id);
            if (updatedCurrentForm) {
              setCurrentFormData(updatedCurrentForm);
            }
          }
        }}
      />

      <CustomDialog
        open={limitDialogOpen}
        onClose={() => setLimitDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        title={
          <AccessTimeFilledIcon sx={{ color: "#d32f2f", fontSize: 32 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              Upload Limit Exceeded
            </Typography>

            <Typography sx={{ color: "#555", mt: 1 }}>
              You have reached the maximum limit for uploading invoices without bills.
              Please contact your administrator or upgrade your plan to continue uploading.
            </Typography>
          </>
        }
        actions={
          <Button
            variant="contained"
            onClick={() => setLimitDialogOpen(false)}
            color="primary"
          >
            OK
          </Button>
        }
      />
    </>
  );
};

export default InvoiceTypeHandler;