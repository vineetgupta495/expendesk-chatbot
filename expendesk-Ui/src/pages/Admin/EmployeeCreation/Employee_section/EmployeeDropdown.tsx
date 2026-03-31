import React from "react";
import CustomDropdown from "../../../../components/InputFields/SelectDropDownField";

interface EmployeeDropdownProps {
  label: string;
  name: string;
  value: string | number | string[];
  onChange: (e: any) => void;
  options: { label: string; value: string | number }[];
  disabled?: boolean;
  multiple?: boolean;
  fieldProps: any;
}

const EmployeeDropdown: React.FC<EmployeeDropdownProps> = ({
  label,
  name,
  value,
  onChange,
  options,
  disabled = false,
  multiple = false,
  fieldProps,
}) => {
  return (
    <CustomDropdown
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      options={options}
      inputPadding="8px"
      fullWidth
      disabled={disabled}
      multiple={multiple}
      {...fieldProps}
    />
  );
};

export default EmployeeDropdown;