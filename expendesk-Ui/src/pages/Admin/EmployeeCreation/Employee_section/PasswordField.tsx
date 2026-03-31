import React from "react";
import { IconButton, InputAdornment } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import CustomTextInputField from "../../../../components/InputFields/InputTextField";

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: boolean;
  helperText?: string;
  showPassword: boolean;
  togglePasswordVisibility: () => void;
  theme: any;
  fieldProps: any;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChange,
  error = false,
  helperText = "",
  showPassword,
  togglePasswordVisibility,
  theme,
  fieldProps,
}) => {
  return (
    <CustomTextInputField
      label={label}
      name="password"
      type={showPassword ? "text" : "password"}
      value={value}
      onChange={onChange}
      error={error}
      helperText={helperText}
      validateOnTouch
      inputPadding="8px"
      endAdornment={
        <InputAdornment position="end">
          <IconButton
            onClick={togglePasswordVisibility}
            edge="end"
            sx={{ color: theme.palette.primary.main }}
          >
            {showPassword ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </InputAdornment>
      }
      {...fieldProps}
    />
  );
};

export default PasswordField;