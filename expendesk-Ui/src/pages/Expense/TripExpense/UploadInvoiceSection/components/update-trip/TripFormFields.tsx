import React, { useState, useEffect } from "react";
import { Grid } from "@mui/material";
import CustomTextInputField from "../../../../../../components/InputFields/InputTextField";
import CustomDatePicker from "../../../../../../components/InputFields/InputDateField";
import { mandatoryFieldStyle } from "../../../../../../commonStyle";
import { useTranslation } from "react-i18next";
import { TripDataType } from "../create-trip/tripTypes";

interface TripFormFieldsProps {
  selectedTripData?: any;
  errorMessage?: string;
  onTripFieldChange?: (field: keyof TripDataType, value: any) => void;
}

const TripFormFields: React.FC<TripFormFieldsProps> = ({
  selectedTripData,
  onTripFieldChange,
}) => {
  const { t } = useTranslation();
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [advanceAmountError, setAdvanceAmountError] = useState<string | null>(
    null,
  );
  const handleAdvanceAmountChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    let value = e.target.value;

    // allow digits only
    if (!/^\d*$/.test(value)) return;

    // if cleared → reset to "0"
    if (value === "") {
      setAdvanceAmountError(null);
      onTripFieldChange?.("advance_amount", "0");
      return;
    }

    // remove leading zero when typing starts
    if (value.length > 1 && value.startsWith("0")) {
      value = value.replace(/^0+/, "");
    }

    // max validation
    if (parseInt(value, 10) > 1000000) {
      setAdvanceAmountError("Advance amount cannot exceed 1000000");
      return;
    }

    setAdvanceAmountError(null);
    onTripFieldChange?.("advance_amount", value);
  };

  useEffect(() => {
    setFromDate(
      selectedTripData?.from_date ? new Date(selectedTripData.from_date) : null,
    );
    setToDate(
      selectedTripData?.to_date ? new Date(selectedTripData.to_date) : null,
    );
  }, [selectedTripData]);

  useEffect(() => {
    if (selectedTripData.from_date && selectedTripData.to_date) {
      if (selectedTripData.from_date > selectedTripData.to_date) {
        setDateError("from date cannot be greater than to date");
      } else {
        setDateError(null);
      }
    } else {
      setDateError(null);
    }
  }, [selectedTripData?.from_date, selectedTripData?.to_date]);

  return (
    <Grid container sx={{ marginTop: 1.5 }}>
      <Grid item xs={12} sm={12} md={12} lg={12}>
        <Grid container spacing={1}>
          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomTextInputField
              sx={mandatoryFieldStyle}
              label={t("common.tripName")}
              name="trip_name"
              value={selectedTripData?.trip_name || ""}
              inputPadding="10.5px"
              validateOnTouch={true}
              required
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomDatePicker
              label={t("updateTrip.fields.startDate")}
              value={fromDate}
              onChange={(date) =>
                onTripFieldChange?.("from_date", date?.toISOString())
              }
              inputPadding="10.5px"
              required
              maxDate={toDate || undefined}
              externalError={
                selectedTripData?.from_date &&
                selectedTripData?.to_date &&
                selectedTripData?.from_date > selectedTripData?.to_date
                  ? "from date cannot be after to date"
                  : null
              }
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomDatePicker
              label={t("updateTrip.fields.endDate")}
              value={toDate}
              onChange={(date) =>
                onTripFieldChange?.("to_date", date?.toISOString())
              }
              required
              inputPadding="10.5px"
              minDate={
                selectedTripData?.from_date
                  ? new Date(selectedTripData.from_date)
                  : undefined
              }
              validateOnTouch={true}
              disabled={!selectedTripData?.from_date}
              externalError={
                selectedTripData?.from_date &&
                selectedTripData?.to_date &&
                selectedTripData?.from_date > selectedTripData?.to_date
                  ? "to date cannot be earlier than from date"
                  : null
              }
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomTextInputField
              sx={mandatoryFieldStyle}
              label={t("updateTrip.fields.advanceAmount")}
              name="advance_amount"
              value={selectedTripData?.advance_amount ?? "0"}
              inputPadding="10.5px"
              validateOnTouch={true}
              onChange={handleAdvanceAmountChange}
              error={!!advanceAmountError}
              helperText={advanceAmountError}
              inputProps={{
                inputMode: "numeric",
              }}
            />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default TripFormFields;
