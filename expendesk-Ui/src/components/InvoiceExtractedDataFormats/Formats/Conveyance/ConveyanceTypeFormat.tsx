import React, { useState, useEffect } from "react";
import CustomDropdown from "../../../InputFields/SelectDropDownField";
import {
  modeOfTravelOptions,
  travelClassOptions,
  vehicleFuelTypeOptions,
  wheelTypeOptions,
  vehicleArrangementOptions
} from "../../../../config";

import { useTheme } from "@mui/material/styles";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import HighlightWrapper from "../Component/HighlightWrapper";

interface ConveyanceTypeFormatProps {
  data: VoucherExtractedData;
  onChange?: (data: VoucherExtractedData) => void;
  is_submitted?: string;
  currentComparisonResult?: any;
}

const ConveyanceTypeFormat: React.FC<ConveyanceTypeFormatProps> = ({ data, onChange, is_submitted, currentComparisonResult }) => {
  const theme = useTheme();
  const isDisabled = is_submitted === "Y";

  const isFieldHighlighted = (fieldName: string): boolean => {
    if (!currentComparisonResult || !currentComparisonResult.different) return false;
    return currentComparisonResult.field_comparison_results?.[fieldName] === true;
  };

  const [formData, setFormData] = useState<VoucherExtractedData>({
    ...data,
    mode_of_travel: data.mode_of_travel || '',
    travel_class: data.travel_class || '',
    vehicle_fuel_type: data.vehicle_fuel_type || '',
    vehicle_type: data.vehicle_type || '',
    cab_type: data.cab_type || ''
  });

  useEffect(() => {
    setFormData({
      ...data,
      mode_of_travel: data.mode_of_travel || '',
      travel_class: data.travel_class || '',
      vehicle_fuel_type: data.vehicle_fuel_type || '',
      vehicle_type: data.vehicle_type || '',
      cab_type: data.cab_type || ''
    });
  }, [data]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === 'mode_of_travel') {
      const resetData: VoucherExtractedData = {
        ...data,
        mode_of_travel: value,
        travel_class: '',
        vehicle_fuel_type: '',
        vehicle_type: '',
        cab_type: ''
      };
      setFormData(resetData);
      onChange?.(resetData);
    } else {
      const updatedData = { ...formData, [name]: value };
      setFormData(updatedData);
      onChange?.(updatedData);
    }
  };

  const showTravelClass = ['train', 'flight'].includes(formData.mode_of_travel ?? '');
  const showVehicleDetails = ['car', 'auto'].includes(formData.mode_of_travel ?? '');

  const labelCellStyle = {
    border: '1px solid #ccc',
    padding: '8px',
    color: theme.palette.secondary.main,
    fontSize: '14px',
    width: '30%',
    verticalAlign: 'top',
  };

  const inputCellStyle = {
    border: '1px solid #ccc',
    padding: '8px',
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginBottom: '20px',
  };

  return (
    <table style={tableStyle}>
      <tbody>
        <tr>
          <td style={labelCellStyle}>Mode of Travel</td>
          <td style={inputCellStyle}>
            <HighlightWrapper
              fieldName="mode_of_travel"
              isFieldHighlighted={isFieldHighlighted}
            >
              <CustomDropdown
                label=""
                name="mode_of_travel"
                value={formData.mode_of_travel?.toLowerCase() || ''}

                options={modeOfTravelOptions}
                onChange={handleChange}
                disabled={isDisabled}
              />
            </HighlightWrapper>
          </td>
        </tr>

        {showTravelClass && (
          <tr>
            <td style={labelCellStyle}>Travel Class</td>
            <td style={inputCellStyle}>
              <CustomDropdown
                label=""
                name="travel_class"
                value={formData.travel_class}
                options={travelClassOptions}
                onChange={handleChange}
                disabled={isDisabled}
              />
            </td>
          </tr>
        )}

        {showVehicleDetails && (
          <>
            <tr>
              <td style={labelCellStyle}>Fuel Type</td>
              <td style={inputCellStyle}>
                <CustomDropdown
                  label=""
                  name="vehicle_fuel_type"
                  value={formData.vehicle_fuel_type}
                  options={vehicleFuelTypeOptions}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </td>
            </tr>
            <tr>
              <td style={labelCellStyle}>Wheel Type</td>
              <td style={inputCellStyle}>
                <CustomDropdown
                  label=""
                  name="vehicle_type"
                  value={formData.vehicle_type}
                  options={wheelTypeOptions}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </td>
            </tr>
            <tr>
              <td style={labelCellStyle}>Vehicle Arrangement</td>
              <td style={inputCellStyle}>
                <CustomDropdown
                  label=""
                  name="cab_type"
                  value={formData.cab_type}
                  options={vehicleArrangementOptions}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </td>
            </tr>
          </>
        )}
      </tbody>
    </table>
  );
};

export default ConveyanceTypeFormat;
