import React, { useState, useEffect } from 'react';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format as formatDate, isEqual, isAfter, isBefore } from 'date-fns';
import { DateRangeConfig } from '../../intefaces/DateRangeInterface';
import ClearIcon from '@mui/icons-material/Clear';
import { IconButton, InputAdornment } from '@mui/material';

interface CustomDatePickerProps {
  label: string;
  value: Date | null;
  onChange?: (date: Date | null) => void;
  required?: boolean;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  format?: string;
  inputPadding?: string | number;
  dateRangeConfig?: DateRangeConfig;
  validateOnTouch?: boolean;
  clearable?: boolean;
  views?: Array<'year' | 'month' | 'day'>;
  openTo?: 'year' | 'month' | 'day';
  externalError?: string | null;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  minDate,
  maxDate,
  format = 'dd-MM-yyyy',
  inputPadding = '2.5px',
  dateRangeConfig,
  validateOnTouch = false,
  clearable = false,
  views,
  openTo,
  externalError = null,
}) => {
  const [wasBlurred, setWasBlurred] = useState(false);
  const [calendarOpened, setCalendarOpened] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);

  const isEmpty = value === null || value === undefined;
  const isDefaultDate =
    required && value && isEqual(new Date(value), new Date(1900, 0, 1));

  useEffect(() => {
    if (required && value && dateRangeConfig) {
      const { minDate: rangeMin, maxDate: rangeMax, errorMessage } = dateRangeConfig;

      if (rangeMin && isBefore(value, rangeMin)) {
        setRangeError(errorMessage || `Date must be on or after ${formatDate(rangeMin, format)}`);
        return;
      }

      if (rangeMax && isAfter(value, rangeMax)) {
        setRangeError(errorMessage || `Date must be on or before ${formatDate(rangeMax, format)}`);
        return;
      }

      setRangeError(null);
    } else {

      setRangeError(null);
    }
  }, [value, dateRangeConfig, required, format]);

  const handleBlur = () => {
    setWasBlurred(true);
  };

  const handleOpen = () => {
    setCalendarOpened(true);
  };

  const handleClose = () => {
    if (calendarOpened && isEmpty && validateOnTouch) {
      setWasBlurred(true);
    }
    setCalendarOpened(false);
  };

  const showRequiredError = required && isEmpty && (!validateOnTouch || wasBlurred);
  const hasExternalError = Boolean(externalError);
  const hasError = !!(showRequiredError || isDefaultDate || (!disabled && rangeError) || hasExternalError);

  const getHelperText = () => {
    if (showRequiredError) return 'This field is required';
    if (isDefaultDate) return 'Please select a valid date';
    if (externalError) return externalError;
    if (rangeError && !disabled) return rangeError;
    return '';
  };

  const effectiveMinDate = dateRangeConfig?.minDate || minDate;
  const effectiveMaxDate = dateRangeConfig?.maxDate || maxDate;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <DatePicker
        label={label}
        value={value}
        onChange={onChange}
        onOpen={handleOpen}
        onClose={handleClose}
        disabled={disabled}
        minDate={effectiveMinDate}
        maxDate={effectiveMaxDate}
        format={format}
        views={views}
        openTo={openTo}
        slotProps={{
          textField: {
            fullWidth: true,
            required: required,
            error: hasError,
            helperText: getHelperText(),
            onBlur: handleBlur,
             InputLabelProps: {
      shrink: true,
      sx: {
        fontSize: '0.875rem',
        transform: 'translate(14px, -9px) scale(0.75)',
      },
    },
            InputProps: clearable && value
              ? {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="clear date"
                        onClick={() => onChange?.(null)}
                        edge="end"
                        size="small"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }
              : {},
            sx: {
              '& .MuiOutlinedInput-root': {
                ...(hasError
                  ? {
                      '& fieldset': {
                        borderColor: 'red',
                        borderWidth: '2px',
                      },
                      '&:hover fieldset': {
                        borderColor: 'red',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'red',
                      },
                    }
                  : {}),
              },
              '& .MuiInputBase-input': {
                padding: `${inputPadding} 0`,
                fontSize: '0.875rem',
              },
              '& .MuiInputBase-inputAdornedEnd': {
                padding: `${inputPadding} 0`,
                fontSize: '0.875rem',
              },
              '& .MuiPickersInputBase-sectionsContainer': {
                direction: 'ltr',
                fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                fontSize: '0.875rem',
                lineHeight: '1.4375em',
                flexGrow: 1,
                outline: 'none',
                display: 'flex',
                flexWrap: 'nowrap',
                overflow: 'hidden',
                letterSpacing: 'inherit',
                width: '182px',
                padding: `${inputPadding} 0`,
              },
            },
          },
          popper: {
            sx: {},
          },
        }}
      />
    </LocalizationProvider>
  );
};

export default CustomDatePicker;