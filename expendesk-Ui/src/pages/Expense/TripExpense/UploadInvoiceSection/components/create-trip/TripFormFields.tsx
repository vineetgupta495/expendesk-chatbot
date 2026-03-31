import React, { useEffect, useState } from "react";
import { Grid } from "@mui/material";
import { TripFormData, ProjectCodeOption, CityCodeOption, EmployeeOption, EligibilityOption } from "./tripTypes";
import CustomTextInputField from "../../../../../../components/InputFields/InputTextField";
import CustomDatePicker from "../../../../../../components/InputFields/InputDateField";
import CustomDropdown from "../../../../../../components/InputFields/SelectDropDownField";
import CustomAutoCompleteDropdown from "../../../../../../components/InputFields/CustomAutoCompleteDropdown";
import { mandatoryFieldStyle } from "../../../../../../commonStyle";
import { journeyOptions } from "../../../../../../config";
import { useTranslation } from 'react-i18next';
import { GetAllEMployees } from "../../../../../../server/api/getAllEmployees";
import { GetEligibilityType } from "../../../../../../server/api/getEligibilityType";
import { PostEligibilityPerDMAmount } from "../../../../../../server/api/postEligibilityPerDmAmount";
import { authService } from "../../../../../../services/api";
import { formatDatefromddMMYYYYToyyyyMMdd } from "../../../../../../components/utis/dateParsingmethod";

interface TripFormFieldsProps {
  formData: TripFormData;
  onTripNameChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAdvanceAmountChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onStartDateChange: (newValue: Date | null) => void;
  onEndDateChange: (newValue: Date | null) => void;
  onJourneyTypeChange: (event: React.ChangeEvent<{ value: unknown }>) => void;
  onProjectCodeChange: (event: React.SyntheticEvent<Element, Event>, newValue: ProjectCodeOption[]) => void;
  onCityCodeChange: (event: React.SyntheticEvent<Element, Event>, newValue: CityCodeOption[]) => void;
  onEmployeeChange: (event: React.SyntheticEvent<Element, Event>, newValue: EmployeeOption[]) => void;
  onEligibilityChange?: (event: React.ChangeEvent<{ value: unknown }>) => void;

  projectCodeList: ProjectCodeOption[];
  cityCodeList: CityCodeOption[];
  employeeList: EmployeeOption[];
  eligibilityList: EligibilityOption[];
  errorMessage: string;

}

const TripFormFields: React.FC<TripFormFieldsProps> = ({
  formData,
  onTripNameChange,
  onAdvanceAmountChange,
  onStartDateChange,
  onEndDateChange,
  onJourneyTypeChange,
  onProjectCodeChange,
  onCityCodeChange,
  projectCodeList,
  cityCodeList,
  eligibilityList,
  onEligibilityChange,

}) => {
  const { t } = useTranslation();

  const [employees, setEmployees] = useState([]);
  const [eligibilities, setEligibilities] = useState([]);
  const [perDmAmount, setPerDmAmount] = useState<number | null>(null);
  const [isLoadingPerDm, setIsLoadingPerDm] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  const isPerDmSelected = eligibilityList.find(
    item => item.eligibility_typeid === formData.selectedEligibilityValue
  )?.description === "Per DM";

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await GetAllEMployees();
        setEmployees(response?.data || []);
      } catch (error) {
        console.error("Failed to fetch employees", error);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    const fetchEligibilities = async () => {
      const status = "T";
      try {
        const response = await GetEligibilityType(status);
        setEligibilities(response?.data || []);
      } catch (error) {
        console.error("Failed to fetch employees", error);
      }
    };

    fetchEligibilities();
  }, []);
  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      if (formData.startDate > formData.endDate) {
        setDateError("from date cannot be greater than to date");
      } else {
        setDateError(null);
      }
    } else {
      setDateError(null);
    }
  }, [formData.startDate, formData.endDate]);

  useEffect(() => {
    const callPerDmApi = async () => {
      if (isPerDmSelected && formData.startDate && formData.endDate) {
        setIsLoadingPerDm(true);
        try {
          const employeeId = parseInt(authService.getEmployeeId() || "0", 10);
          const payload = {
            employee_id: employeeId,
            from_date: formatDatefromddMMYYYYToyyyyMMdd(formData.startDate?.toISOString() || ""),
            to_date: formatDatefromddMMYYYYToyyyyMMdd(formData.endDate?.toISOString() || "")
          };

          console.log("Calling PerDM API with payload:", payload);
          const response = await PostEligibilityPerDMAmount(payload);

          if (response.error === false && response.data) {
            setPerDmAmount(response.data.data.perdmAmount);
            console.log("PerDM Amount received:", response.data.data.perdmAmount);
          } else {
            console.error("Error fetching PerDM amount:", response.message);
            setPerDmAmount(null);
          }
        } catch (error) {
          console.error("Failed to fetch PerDM amount:", error);
          setPerDmAmount(null);
        } finally {
          setIsLoadingPerDm(false);
        }
      } else {
        setPerDmAmount(null);
      }
    };

    callPerDmApi();
  }, [isPerDmSelected, formData.startDate, formData.endDate])
  return (
    <Grid container sx={{ marginTop: 1.5 }}>
      <Grid item xs={12} sm={12} md={12} lg={12}>
        <Grid container spacing={1}>
          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomTextInputField
              sx={mandatoryFieldStyle}
              label={t('common.tripName')}
              name="trip_name"
              value={formData.tripname}
              onChange={onTripNameChange}
              inputPadding="10.5px"
              validateOnTouch={true}
              required
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomDatePicker
              label={t('createNewTrip.fields.startDate')}
              value={formData.startDate}
              onChange={onStartDateChange}
              inputPadding="10.5px"
              required
              validateOnTouch={true}
              maxDate={formData.endDate || undefined}
              // externalError={dateError} // ✅ IMPORTANT
              externalError={
                formData.startDate &&
                  formData.endDate &&
                  formData.startDate > formData.endDate
                  ? "from date cannot be after to date"
                  : null
              }
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomDatePicker
              label={t('createNewTrip.fields.endDate')}
              value={formData.endDate}
              onChange={onEndDateChange}
              required
              inputPadding="10.5px"
              minDate={formData.startDate || undefined} // ✅ correct
              validateOnTouch={true}
              // externalError={dateError}
              externalError={
                formData.startDate &&
                  formData.endDate &&
                  formData.endDate < formData.startDate
                  ? "To date cannot be earlier than from date"
                  : null
              }
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>

            <CustomDropdown
              label={t('createNewTrip.fields.selectEligibilityType')}
              name="eligibilityType"
              value={formData.selectedEligibilityValue}
              required
              onChange={onEligibilityChange}
              options={eligibilityList.map((item) => ({
                label: item.description,
                value: item.eligibility_typeid,
              }))}
              inputPadding="10.5px"
              validateOnTouch={true}
              disabled={!formData.startDate}
            />


          </Grid>
          {isPerDmSelected && (
            <Grid item xs={12} sm={12} md={12} lg={6}>
              <CustomTextInputField
                label={t('createNewTrip.fields.PerDmAmount')}
                name="perDmAmount"
                value={perDmAmount}
                type="number"
                fullWidth
                inputPadding="10.5px"
                required
                validateOnTouch={true}
                disabled
              />
            </Grid>
          )}

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomDropdown
              label={t('createNewTrip.fields.journeyType')}
              name="journeyType"
              value={formData.selectedValue}
              onChange={onJourneyTypeChange}
              options={journeyOptions}
              inputPadding="10.5px"
              validateOnTouch={true}
            />
          </Grid>



          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            lg={6}
            sx={{ maxHeight: "120px", overflowY: "auto" }}
          >
            <CustomAutoCompleteDropdown
              label={t('createNewTrip.fields.selectCity')}
              value={formData.selectedCityCodesOptions}
              onChange={onCityCodeChange}
              options={cityCodeList}
              sx={mandatoryFieldStyle}
              required = {true}
            />
          </Grid>


        </Grid>

        <Grid container spacing={1} sx={{ marginTop: 0 }}>

          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            lg={6}
            sx={{ maxHeight: "80px", overflowY: "auto" }}
          >
            <CustomAutoCompleteDropdown
              label={t('createNewTrip.fields.selectProjectCode')}
              value={formData.selectedProjectCodesOptions}
              onChange={onProjectCodeChange}
              options={projectCodeList}
              sx={mandatoryFieldStyle}
            />
          </Grid>

          <Grid item xs={12} sm={12} md={12} lg={6}>
            <CustomTextInputField
              label={t('createNewTrip.fields.advanceAmount')}
              name="advanceAmount"
              // value={formData.advanceAmount}
              value={formData?.advanceAmount ?? ""}
              // type="number"
              fullWidth
              inputPadding="10.5px"
              onChange={onAdvanceAmountChange}
              // onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              //               const value = e.target.value;

              //               // allow only numbers
              //               if (/^\d*$/.test(value)) {
              //                 onAdvanceAmountChange?.(value);
              //               }
              // }}
              inputProps={{
                inputMode: "numeric", // mobile numeric keyboard
                maxLength: 10,        // optional
              }}
            />
            {/* <CustomTextInputField
                          sx={mandatoryFieldStyle}
                          label={t('updateTrip.fields.advanceAmount')}
                          name="advance_amount"
                          value={selectedTripData?.advance_amount ?? ""}
                          inputPadding="10.5px"
                          validateOnTouch={true}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const value = e.target.value;
             
                            // allow only numbers
                            if (/^\d*$/.test(value)) {
                              onTripFieldChange?.('advance_amount', value);
                            }
                          }}
                          inputProps={{
                            inputMode: "numeric", // mobile numeric keyboard
                            maxLength: 10,        // optional
                          }}
                        />  */}
          </Grid>

        </Grid>
      </Grid>
    </Grid>
  );
};

export default TripFormFields;
