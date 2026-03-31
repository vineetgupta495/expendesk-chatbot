import React, { useEffect, useState } from "react";
import { Typography, Alert, AlertTitle } from "@mui/material";
import MainCard from "../../../../../../components/MainCard/MainCard";
import LoadingBackdrop from "../../../../../../components/Loader/Loader";
import TripFormFields from "./TripFormFields";
import TripFormActions from "./TripFormActions";
import TripDialogs from "./TripDialogs";
import { useTripForm } from "./useTripForm";
import { CreateTripComponentProps } from "./tripTypes";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { useTranslation } from 'react-i18next';
 
const CreateTripComponent: React.FC<CreateTripComponentProps> = ({
  onGoBack,
  onClose
}) => {
  const {
    formData,
    projectCodeList,
    cityCodeList,
    employeeList,
    eligibilityList,
    isLoading,
    errorMessage,
    updateFormData,
    handleTripNameChange,
    handleAdvanceAmountChange,
    handleProjectCodeChange,
    handleCityCodeChange,
    handleEmployeeChange,
    handleEligibilityChange,
    submitTrip,
    resetForm,
  } = useTripForm();
  const { t } = useTranslation();
  const [successDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<React.ReactNode | null>(null);
  const [tripId, setTripId] = useState<number | null>(null);
  const [tripData, setTripData] = useState<any>(null);
  const [showFutureDateAlert, setShowFutureDateAlert] = useState(false);
  const [overlapDialogOpen, setOverlapDialogOpen] = useState<boolean>(false);
  const [perDmDialogOpen, setPerDmDialogOpen] = useState<boolean>(false);
  const [dateError, setDateError] = useState<string | null>(null);
 
  const handleCreateTrip = async () => {
    try {
      const result = await submitTrip();
      console.log("result for trip!!!", result);
 
      if (result.tripId === null || result.tripId === "null") {
        setOverlapDialogOpen(true);
        return;
      }
      setTripId(result.tripId);
      setTripData(result.tripData);
 
      if (result.tripData && result.tripData.eligibility_type_id === 4) {
        setPerDmDialogOpen(true);
      } else {
        setSuccessDialogOpen(true);
      }
 
    } catch (error: any) {
      if (error.message.includes("Please enter Trip name")) {
        setErrorDialogOpen(true);
      } else {
        setValidationError(
          <Alert severity="error">
            <AlertTitle>Error</AlertTitle>
            {error.message || "Unable to create trip. Please try again."}
          </Alert>
        );
      }
    }
  };
 
  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false);
    resetForm();
 
    if (
      formData.startDate &&
      formData.endDate &&
      formData.startDate > new Date() &&
      formData.endDate > new Date()
    ) {
      setShowFutureDateAlert(true);
      if (onGoBack) {
        onGoBack();
      }
    } else {
      if (onClose) {
        onClose(tripId, tripData);
      }
      if (onGoBack) {
        onGoBack();
      }
    }
  };
 
  const handleAlertClose = () => {
    setShowFutureDateAlert(false);
    if (onGoBack) {
      onGoBack();
    }
  };
 
  const handleErrorDialogClose = () => {
    setErrorDialogOpen(false);
  };
 
  const handleOverlapDialogClose = () => {
    setOverlapDialogOpen(false);
  };
 
  const handlePerDmDialogClose = () => {
    setPerDmDialogOpen(false);
    if (onGoBack) {
      onGoBack();
    }
  };
useEffect(() => {
  if (!formData?.startDate || !formData?.endDate) {
    setDateError(null);
    return;
  }
 
  const from = new Date(formData.startDate);
  const to = new Date(formData.endDate);
 
  if (to < from) {
    setDateError("End date cannot be earlier than start date");
  } else {
    setDateError(null);
  }
}, [formData?.startDate, formData?.endDate]);
 
 
const isFormInvalid =
  !formData.tripname?.trim() ||
  !formData.startDate ||
  !formData.endDate ||
  // !formData.selectedEligibilityValue ||
  !formData.selectedCityCodesOptions?.length ||
  !!dateError;
  return (
    <>
      <LoadingBackdrop open={isLoading} />
     
      <MainCard>
        <Typography
          variant="subtitle1"
          component="span"
          sx={{ fontWeight: 500 }}
          color="primary"
        >
          <b>{t('createNewTrip.description')}</b>
        </Typography>
 
        <TripFormFields
          formData={formData}
          onTripNameChange={handleTripNameChange}
          onAdvanceAmountChange={handleAdvanceAmountChange}
          onStartDateChange={(newValue) => updateFormData({ startDate: newValue })}
          onEndDateChange={(newValue) => updateFormData({ endDate: newValue })}
          onJourneyTypeChange={(e) => updateFormData({ selectedValue: e.target.value as string })}
          onProjectCodeChange={handleProjectCodeChange}
          onCityCodeChange={handleCityCodeChange}
          onEmployeeChange={handleEmployeeChange}
          onEligibilityChange={handleEligibilityChange}
          projectCodeList={projectCodeList}
          cityCodeList={cityCodeList}
          employeeList={employeeList}
          errorMessage={errorMessage}
          eligibilityList={eligibilityList}
         
        />
 
        <TripFormActions
          onCreateTrip={handleCreateTrip}
          onGoBack={onGoBack}
          disableUpdateButton={isFormInvalid}
        />
 
        <TripDialogs
          successDialogOpen={successDialogOpen}
          errorDialogOpen={errorDialogOpen}
          tripName={formData.tripname}
          tripId={tripId}
          validationError={validationError}
          onSuccessDialogClose={handleSuccessDialogClose}
          onErrorDialogClose={handleErrorDialogClose}
          startDate={formData.startDate}
          endDate={formData.endDate}
          overlapDialogOpen={overlapDialogOpen}
          onOverlapDialogClose={handleOverlapDialogClose}
          perDmDialogOpen={perDmDialogOpen}
          onPerDmDialogClose={handlePerDmDialogClose}
        />
      </MainCard>
      <CustomAlert
        open={showFutureDateAlert}
        type="warning"
        message="You cannot upload any invoice here."
        onClose={handleAlertClose}
        duration={10000}
      />
    </>
  );
};
 
export default CreateTripComponent;
 