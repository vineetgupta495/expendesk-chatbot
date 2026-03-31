import React, { useState } from 'react';
import { TextField, TextFieldProps, InputAdornment } from '@mui/material';

interface CustomTextFieldProps extends Omit<TextFieldProps, 'variant'> {
  label: string;
  name: string;
  value: string | number | null;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  fullWidth?: boolean;
  type?: string;
  validateOnTouch?: boolean;
  inputPadding?: string | number;
  disableErrorHighlight?: boolean;
  endAdornment?: React.ReactNode;
}

const CustomTextInputField: React.FC<CustomTextFieldProps> = ({
  label,
  name,
  value,
  onChange,
  required = false,
  fullWidth = true,
  type = 'text',
  validateOnTouch = false,
  inputPadding = '2.5px', 
  disableErrorHighlight = false,
  endAdornment,
  ...props
}) => {
  const [touched, setTouched] = useState(false);
  
  const isEmpty = value === null || value === undefined || value === '';
  const isRequiredError = required && isEmpty && (!validateOnTouch || touched);
  const isNegativeValueError =
    required && type === 'number' && value !== null && Number(value) <= 0;
  const isError = isRequiredError || isNegativeValueError;
const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (type === 'number') {
    if (['-'].includes(e.key)) {
      e.preventDefault();
    }
  }
};
  const handleBlur = () => {
    setTouched(true);
  };
let helperTextMessage = '';

if (disableErrorHighlight) {
  if (isNegativeValueError) {
    helperTextMessage = 'value should be greater than zero';
  }
} else {
  if (isRequiredError) {
    helperTextMessage = 'This field is required';
  } else if (isNegativeValueError) {
    helperTextMessage = 'value should be greater than zero';
  }
}
  return (
    <TextField
      label={label}
      name={name}
      value={value ?? ''}
      onChange={onChange}
      onBlur={handleBlur}
      required={required}
      fullWidth={fullWidth}
      error={isError}
      helperText={helperTextMessage}
      variant="outlined"
      type={type}
      onKeyDown={handleKeyDown}
      InputProps={{
        sx: {
          '& .MuiOutlinedInput-input': {
            padding: `${inputPadding} 14px`,
            boxSizing: 'content-box',
            minWidth: 0,
            width: '100%',
            fontSize: '0.875rem',
            animation: 'mui-auto-fill-cancel 10ms'
          },
          ...(isError && !disableErrorHighlight && {
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "red !important",
              borderWidth: "2px"
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "red !important"
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "red !important"
            }
          })
        },
        endAdornment: endAdornment ? <InputAdornment position="end">{endAdornment}</InputAdornment> : undefined,
      }}
      InputLabelProps={{
        shrink:true,
        sx: {
          fontSize: '0.875rem',
          '&.MuiInputLabel-outlined': {
            transform: 'translate(14px, 50%) scale(1)',
            '&.MuiInputLabel-shrink': {
              transform: 'translate(14px, -9px) scale(0.75)',
            }
          }
        }
      }}
      {...props}
    />
  );
};

export default CustomTextInputField;