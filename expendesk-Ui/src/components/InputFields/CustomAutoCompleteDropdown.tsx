import React, { HTMLAttributes, useEffect, useState } from 'react';
import {
  Autocomplete,
  TextField,
  Paper,
  AutocompleteRenderInputParams,
  TextFieldProps,
} from '@mui/material';

interface OptionType {
  label: string;
  value: string;
}

interface CustomAutocompleteProps {
  label: string;
  value: OptionType[] | OptionType | null;
  onChange?: (event: React.SyntheticEvent<Element, Event>, value: OptionType[]) => void;
  options?: OptionType[];
  required?: boolean;
  fullWidth?: boolean;
  sx?: TextFieldProps['sx'];
  multiple?: boolean;
}
interface DropdownPaperProps {
  children: React.ReactNode;
}

// const DropdownPaper = ({ children }: DropdownPaperProps) => {
//   return <Paper>{children}</Paper>;
// };
const DropdownPaper = (props: HTMLAttributes<HTMLElement>) => {
  return <Paper {...props} />;
};
const CustomAutoCompleteDropdown: React.FC<CustomAutocompleteProps> = ({
  label,
  value,
  onChange,
  options,
  multiple,
  required = false,
  fullWidth = true,
  sx = {},
}) => {
  const [touched, setTouched] = useState(false);
  const [showError, setShowError] = useState(false);

  // const isInvalid = required && (
  //   (multiple && Array.isArray(value) && value.length === 0) ||
  //   (!multiple && value === null)
  // );
const isInvalid = required && (
  !value ||
  (Array.isArray(value) && value.length === 0)
);

  useEffect(() => {
    if (isInvalid && touched) {
      setShowError(true);
    }
  }, [value, isInvalid, touched]);

  return (
    <Autocomplete
      // multiple={multiple ? multiple : true}
      multiple={multiple ?? true}
      value={value as any}
      onChange={(event, newValue) => {

        onChange?.(event, newValue);
        setTouched(true);
      }}
      options={options ?? []}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, val) => option.value === val.value}
      renderInput={(params: AutocompleteRenderInputParams) => (
        <TextField
          {...params}
          label={label}
          variant="outlined"
          required={required}
          error={showError && isInvalid}
          helperText={showError && isInvalid ? 'This field is required' : ''}
          onBlur={() => {
            setTouched(true);
            setShowError(true);
          }}
          fullWidth={fullWidth}
          sx={{
            fontSize: '0.875rem',
            ...sx,
            '& .MuiOutlinedInput-root': {
              '& .MuiAutocomplete-input': {
                padding: '0.5px 11px 0.5px 0px',
              },
              ...(showError && isInvalid && {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'red',
                  borderWidth: '2px',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'red',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'red',
                },
              }),
            },
          }}
          InputLabelProps={{
            sx: {
              fontSize: '0.875rem',
            },
          }}
        />
      )}
      PaperComponent={DropdownPaper}
      sx={{ width: fullWidth ? '100%' : undefined }}
      
    />
  );
};

export default CustomAutoCompleteDropdown;
