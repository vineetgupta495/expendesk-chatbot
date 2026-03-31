import React from "react";
import CustomTextInputField from "../../../../components/InputFields/InputTextField";

interface EmployeeTextFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  fieldProps: any;
}

const EmployeeTextField: React.FC<EmployeeTextFieldProps> = ({
  label,
  name,
  value,
  onChange,
  disabled = false,
  error = false,
  helperText = "",
  fieldProps,
}) => {
  return (
    <CustomTextInputField
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      error={error}
      helperText={helperText}
      validateOnTouch
      inputPadding="8px"
      {...fieldProps}
    />
  );
};

export default EmployeeTextField;