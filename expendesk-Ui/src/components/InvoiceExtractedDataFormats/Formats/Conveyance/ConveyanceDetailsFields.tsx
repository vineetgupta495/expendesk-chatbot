import React from "react";
import { useTheme } from "@mui/material/styles";
import CustomTextInputField from "../../../InputFields/InputTextField";
import CustomDatePicker from "../../../InputFields/InputDateField";
import HighlightWrapper from "../Component/HighlightWrapper";

interface ConveyanceDetailsFieldsProps {
  formData: {
    no_of_hours: string;
    distance: string;
    from_location: string;
    to_location: string;
    is_submitted?: string;
  };
  departureDate: Date | null;
  arrivalDate: Date | null;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDateChange: (
    field: "departure_date" | "arrival_date"
  ) => (date: Date | null) => void;
  from?: "ApprovervoucherView" | "other";
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean;
  currentComparisonResult?: any;
}

const ConveyanceDetailsFields: React.FC<ConveyanceDetailsFieldsProps> = ({
  formData,
  currentComparisonResult,
  departureDate,
  arrivalDate,
  onFieldChange,
  onDateChange,
  fromSentBack,
  fromApproverSentBack
}) => {
  const theme = useTheme();
  const isDisabled = formData?.is_submitted === "Y";

  // const isFieldHighlighted = (fieldName: string): boolean => {
  //   if (!currentComparisonResult || !currentComparisonResult.different) return false;
  //   return currentComparisonResult.field_comparison_results?.[fieldName] === true;
  // };

const isFieldHighlighted = (fieldName: string): boolean =>
  currentComparisonResult?.different === true &&
  currentComparisonResult?.field_comparison_results?.[fieldName] === true;

  const labelCellStyle = {
    border: "1px solid #ccc",
    padding: "8px",
    color: theme.palette.secondary.main,
    fontSize: "14px",
    width: "30%",
    verticalAlign: "top",
  };

  const inputCellStyle = {
    border: "1px solid #ccc",
    padding: "8px",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    marginBottom: "20px",
  };

  return (
    <table style={tableStyle}>
      <tbody>
        <tr>
        </tr>
        <tr>
          <td style={labelCellStyle}>Distance (in km)</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="distance"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="distance"
                value={formData.distance}
                onChange={onFieldChange}
                type="number"
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>
        <tr>
          <td style={labelCellStyle}>From Location</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="from_location"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="from_location"
                value={formData.from_location}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>
        <tr>
          <td style={labelCellStyle}>To Location</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="to_location"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomTextInputField
                label=""
                name="to_location"
                value={formData.to_location}
                onChange={onFieldChange}
                fullWidth
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>
        <tr>
          <td style={labelCellStyle}>Departure Date</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="departure_date"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDatePicker
                label=""
                value={departureDate}
                onChange={onDateChange("departure_date")}
                format="dd-MM-yyyy"
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>
        <tr>
          <td style={labelCellStyle}>Arrival Date</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="arrival_date"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDatePicker
                label=""
                value={arrivalDate}
                onChange={onDateChange("arrival_date")}
                format="dd-MM-yyyy"
                disabled={isDisabled || fromSentBack || fromApproverSentBack}
              />
            </HighlightWrapper>
          </td>
        </tr>
      </tbody>
    </table>
  );
};

export default ConveyanceDetailsFields;
