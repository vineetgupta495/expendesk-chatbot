import React, { useState, useEffect } from 'react';
import { TextField, MenuItem, TextFieldProps } from '@mui/material';

interface OptionType {
  label: string;
  value: string | number ;
}

interface CustomDropdownProps extends Omit<TextFieldProps, 'variant'> {
  label: string;
  name: string;
  value: string | string[] | null | undefined | number | number[] | boolean;
  options: OptionType[];
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  multiple?: boolean;
  fullWidth?: boolean;
  validateOnTouch?: boolean; 
  inputPadding?: string | number;  
  helperText?: string; 
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label,
  name,
  value,
  options,
  onChange,
  required = false,
  multiple = false,
  fullWidth = true,
  validateOnTouch = false,  
  inputPadding = '2.5px',   
  helperText,
  ...props
}) => {
  const [touched, setTouched] = useState(false);
  const [showError, setShowError] = useState(false);

  const isValueInOptions = options.some(option => option.value === value);

  
  const isInvalid = required && (
    value === null || 
    value === undefined || 
    value === '' || 
    (Array.isArray(value) && value.length === 0)|| 
    !isValueInOptions
  );

  useEffect(() => {
    if (isInvalid && !validateOnTouch) {
      setShowError(true);
    }
  }, [value, isInvalid, validateOnTouch]);

  const handleBlur = () => {
    setTouched(true);
    if (validateOnTouch) {
      setShowError(true);
    }
  };

  const getHelperText = () => {
    if (helperText) {
      return helperText;
    }
    if (showError && isInvalid && (!validateOnTouch || touched)) {
      return 'This field is required';
    }
    return '';
  };

  return (
    <TextField
      select
      label={label}
      name={name}
      value={value || (multiple ? [] : '')}
      onChange={onChange}
      onBlur={handleBlur}
      required={required}
      fullWidth={fullWidth}
      error={showError && isInvalid && (!validateOnTouch || touched)}
      helperText={getHelperText()}
      SelectProps={{
        multiple: multiple,
        MenuProps: {
          disableScrollLock: true,
          PaperProps: {
            style: {
              maxHeight: 48 * 4.5,
            },
          },
        },
      }}
      variant="outlined"
      InputProps={{
        sx: {
          '& .MuiSelect-select': {
            padding: `${inputPadding} 14px`,  
            height: '1.4375em',
            boxSizing: 'content-box',
            minWidth: 0,
            width: '100%',
            fontSize: '0.875rem',
            animation: 'mui-auto-fill-cancel 10ms',
            cursor: 'pointer',
            userSelect: 'none',
          },
          ...(showError && isInvalid && {
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "red",
              borderWidth: "2px"
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "red"
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "red"
            }
          })
        }
      }}
      InputLabelProps={{
        shrink:true,
        sx: {
          fontSize: '0.875rem',
          // Center the label vertically
          '&.MuiInputLabel-outlined': {
            transform: 'translate(14px, 50%) scale(1)',
            '&.MuiInputLabel-shrink': {
              transform: 'translate(14px, -9px) scale(0.75)',
            }
          }
        }
      }}
      {...props}
    >
      {options.map((option) => (
        <MenuItem key={String(option.value)} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default CustomDropdown;