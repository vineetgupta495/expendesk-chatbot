import React, { useEffect, useState } from "react";
import { useTheme } from "@mui/material/styles";
import CustomTextInputField from "../../../InputFields/InputTextField";
import CustomDatePicker from "../../../InputFields/InputDateField";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../../../intefaces/DateRangeInterface";
import { useTranslation } from "react-i18next";
import HighlightWrapper from "../Component/HighlightWrapper";
import { GetStateCode } from "../../../../server/api/getAllState";
import CustomDropdown from "../../../InputFields/SelectDropDownField";
import { GetAllCityForTenant } from "../../../../server/api/getAllCityForTenant";
// import { generateCheckinCheckoutDateRangeConfig } from "../../../utis/generateDateRangeConfig";

interface HotelFormFieldsProps {
  formData: VoucherExtractedData;
  checkindate: Date | null;
  checkoutdate: Date | null;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDateChange: (fieldName: string) => (date: Date | null) => void;
  DateRangeConfig: DateRangeConfig;
  from?: "ApprovervoucherView" | "other";
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean;
  currentComparisonResult: any;
}

interface CityOption {
  label: string;
  value: string;
}

interface StateOption {
  label: string;
  value: string;
}

const HotelFormFields: React.FC<HotelFormFieldsProps> = ({
  formData,
  checkindate,
  checkoutdate,
  onFieldChange,
  onDateChange,
  DateRangeConfig,
  fromSentBack,
  currentComparisonResult
}) => {
  const theme = useTheme();
  const isDisabled = formData?.is_submitted === "Y";
  const { t } = useTranslation();
const [dateError, setDateError] = useState<string | null>(null);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [stateOptions, setStateOptions] = useState<StateOption[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);

  useEffect(() => {
    // Fetch city options
    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const response = await GetAllCityForTenant();
        // Adjust the mapping based on your API response structure
        const cities = response.data.map((city: any) => ({
          label: city.city_name , 
          value: city.city_name, 
        }));
        
        // If formData.city exists and not in options, add it
        if (formData.city && !cities.find((c: CityOption) => c.value === formData.city)) {
          cities.unshift({ label: formData.city, value: formData.city });
        }
        
        setCityOptions(cities);
      } catch (error) {
        console.error("Error fetching cities:", error);
        // If API fails, set empty array or show existing value as option
        setCityOptions([]);
      } finally {
        setLoadingCities(false);
      }
    };

    // Fetch state options
    const fetchStates = async () => {
      setLoadingStates(true);
      try {
        const response = await GetStateCode();
        // Adjust the mapping based on your API response structure
        const states = response.data.map((state: any) => {
          const stateName = state.state || "";
          return {
            label: stateName, 
            value: stateName, 
          };
        });
        
        // If formData.state exists and not in options, add it
        if (formData.state && !states.find((s: StateOption) => s.value === formData.state)) {
          states.unshift({ label: formData.state, value: formData.state });
        }
        
        setStateOptions(states);
      } catch (error) {
        console.error("Error fetching states:", error);
        // If API fails, set empty array
        setStateOptions([]);
      } finally {
        setLoadingStates(false);
      }
    };

    fetchCities();
    fetchStates();
  }, []); 

  // const isFieldHighlighted = (fieldName: string): boolean => {
  //   if (!currentComparisonResult || !currentComparisonResult.different) return false;
  //   return currentComparisonResult.field_comparison_results?.[fieldName] === true;
  // };
const isFieldHighlighted = (fieldName: string): boolean =>
  currentComparisonResult?.different === true &&
  currentComparisonResult.field_comparison_results?.[fieldName] === true;
  
  const tableRowStyle = {
    border: "1px solid #ccc",
    padding: "4px",
    color: theme.palette.secondary.main,
    fontSize: "14px",
  };

  const tableCellStyle = {
    border: "1px solid #ccc",
    padding: "4px",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    marginBottom: "20px",
  };
  const getGstStateCode = (gst?: string) =>
  gst && gst.length >= 2 ? gst.substring(0, 2) : null;

const isGstStateMismatch =
  formData.guest_company_gst_no &&
  formData.vendor_company_gst_no &&
  getGstStateCode(formData.guest_company_gst_no) !==
    getGstStateCode(formData.vendor_company_gst_no);
useEffect(() => {
  if (!checkindate || !checkoutdate) {
    setDateError(null);
    return;
  }

  const from = new Date(checkindate);
  const to = new Date(checkoutdate);

  if (to < from) {
    setDateError("checkout date cannot be earlier than checkin date");
  } else {
    setDateError(null);
  }
}, [checkindate, checkoutdate]);
  return (
    <table style={tableStyle}>
      <tbody>
        <tr>
          <th scope="row" style={tableRowStyle}> {t("fields.guestName")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="guest_name"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="guest_name"
                value={formData.guest_name}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.checkInDate")}*</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="check_in_date"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDatePicker
                label=""
                value={checkindate}
                onChange={onDateChange("check_in_date")}
                required
                format="dd-MM-yyyy"
                dateRangeConfig={DateRangeConfig}
                disabled={isDisabled || fromSentBack}
                externalError={dateError}

              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.checkOutDate")}*</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="check_out_date"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDatePicker
                label=""
                value={checkoutdate}
                onChange={onDateChange("check_out_date")}
                required
                format="dd-MM-yyyy"
                dateRangeConfig={DateRangeConfig}
                disabled={isDisabled || fromSentBack}
                externalError={dateError}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row"style={tableRowStyle}>{t("fields.pincode")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="pincode"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="pincode"
                value={formData.pincode}
                onChange={onFieldChange}
                type="number"
                fullWidth
                disabled={isDisabled || fromSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.city")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="city"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDropdown
                label=""
                name="city"
                value={formData.city || ""}
                options={cityOptions}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack || loadingCities}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.state")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="state"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDropdown
                label=""
                name="state"
                value={formData.state || ""}
                options={stateOptions}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack || loadingStates}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.gstNumber")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="guest_company_gst_no"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="guest_company_gst_no"
                value={formData.guest_company_gst_no}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>

        <tr>
          <th scope="row" style={tableRowStyle}>{t("fields.VendorGst")}</th>
          <td style={tableCellStyle} colSpan={3}>
            <HighlightWrapper
              fieldName="vendor_company_gst_no"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="vendor_company_gst_no"
                value={formData.vendor_company_gst_no}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>

      </tbody>
      {isGstStateMismatch && (
  <span
    style={{
      color: "#D32F2F",
      fontSize: "13px",
      display: "block",
      marginTop: "4px",
    }}
  >
    Guest Company GST Number does not match Vendor Company GST Number.
  </span>
)}
    </table>

  );
};

export default HotelFormFields;
