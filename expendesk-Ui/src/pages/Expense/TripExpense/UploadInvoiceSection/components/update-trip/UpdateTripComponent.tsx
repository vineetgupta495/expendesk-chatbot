import React, { useEffect, useState } from "react";
import { Typography, Alert, AlertTitle } from "@mui/material";
import MainCard from "../../../../../../components/MainCard/MainCard";
import TripFormFields from "./TripFormFields";
import TripFormActions from "./TripFormActions";
import TripDialogs from "./TripDialogs";
import { UpdateTripComponentProps } from "../create-trip/tripTypes";
import { useTranslation } from 'react-i18next';
import { PostUpdateTrip } from "../../../../../../server/api/postUpdateTrip";
import { TripDataType } from "../create-trip/tripTypes";
 
const UpdateTripComponent: React.FC<UpdateTripComponentProps> = ({
  onGoBack,
  selectedTripData,
}) => {
  console.log('selectedTripData in UpdateTripComponent:', selectedTripData);
  const { t } = useTranslation();
  const [successDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<React.ReactNode | null>(null);
  const [dateData, setDateData] = useState<any>(null);
  const [showMessage, setShowMessage] = useState<string | null>(null);
 
  const [originalData, setOriginalData] = useState<TripDataType | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  /* ---------------- Initialize form data ---------------- */
  useEffect(() => {
    if (!selectedTripData) return;
 
    const initialData: TripDataType = {
      from_date: selectedTripData.from_date,
      to_date: selectedTripData.to_date,
      advance_amount: selectedTripData.advance_amount,
    };
 
    setOriginalData(initialData);
    setDateData(initialData);
    setIsDirty(false);
  }, [selectedTripData]);
 
  useEffect(() => {
    if (!dateData?.from_date || !dateData?.to_date) {
      setDateError(null);
      return;
    }
 
    const from = new Date(dateData.from_date);
    const to = new Date(dateData.to_date);
 
    if (to < from) {
      setDateError("End date cannot be earlier than start date");
    } else {
      setDateError(null);
    }
  }, [dateData?.from_date, dateData?.to_date]);
 
  /* ---------------- Dirty check ---------------- */
  const normalizeAmount = (val: any) =>
    val === "" || val === null || val === undefined
      ? ""
      : Number(val);
 
  const normalizeDate = (val: any) =>
    val ? val.split("T")[0] : "";
 
  const checkIsDirty = (updated: TripDataType) => {
    if (!originalData) return false;
 
    return (
      normalizeDate(originalData.from_date) !==
      normalizeDate(updated.from_date) ||
      normalizeDate(originalData.to_date) !==
      normalizeDate(updated.to_date) ||
      normalizeAmount(originalData.advance_amount) !==
      normalizeAmount(updated.advance_amount)
    );
  };
  /* ---------------- Update API ---------------- */
  const handleUpdateTrip = async () => {
    if (!isDirty || !dateData || dateError) return;
 
    try {
      const payload = {
        trip_id: selectedTripData.trip_id,
        is_overlapping_matched_required: false,
        from_date: dateData.from_date
          ? dateData.from_date.split("T")[0]
          : "",
        to_date: dateData.to_date
          ? dateData.to_date.split("T")[0]
          : "",
        advance_amount: dateData.advance_amount || "",
      };
 
      const result = await PostUpdateTrip(payload);
 
      if (result.error) {
        setValidationError(result.data.error);
        setShowMessage(result.data.message);
        setErrorDialogOpen(true);
      } else {
        setValidationError(null);
        setShowMessage(result.data.message);
        setSuccessDialogOpen(true);
      }
    } catch (error: any) {
      setValidationError(
        <Alert severity="error">
          <AlertTitle>Error</AlertTitle>
          {error.message || "Unable to update trip. Please try again."}
        </Alert>
      );
      setErrorDialogOpen(true);
    }
  };
 
  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false);
    onGoBack();
 
  };
 
  const handleErrorDialogClose = () => {
    setErrorDialogOpen(false);
    onGoBack();
  };
  /* ---------------- Field change handler ---------------- */
  const handleTripFieldChange = (field: keyof TripDataType, value: any) => {
    setDateData((prev: TripDataType) => {
      if (!prev) return prev;
 
      const updated = { ...prev, [field]: value };
      setIsDirty(checkIsDirty(updated));
      return updated;
    });
  };
 
  const isFormInvalid =
  !dateData?.from_date ||
  !dateData?.to_date ||
  !!dateError ||
  !isDirty;
 
  return (
 
    <MainCard>
      <Typography
        variant="subtitle1"
        component="span"
        sx={{ fontWeight: 500 }}
        color="primary"
      >
        <b>{t('updateTrip.description')}</b>
      </Typography>
 
      <TripFormFields
        selectedTripData={{ ...selectedTripData, ...dateData }}
        onTripFieldChange={handleTripFieldChange}
      />
 
      <TripFormActions
        onCreateTrip={handleUpdateTrip}
        onGoBack={onGoBack}
        disableUpdateButton={isFormInvalid}
        selectedTripData={selectedTripData}
      />
 
      <TripDialogs
        successDialogOpen={successDialogOpen}
        errorDialogOpen={errorDialogOpen}
        showMessage={showMessage}
        validationError={validationError}
        onSuccessDialogClose={handleSuccessDialogClose}
        onErrorDialogClose={handleErrorDialogClose}
      />
    </MainCard>
 
  );
};
 
export default UpdateTripComponent;
 