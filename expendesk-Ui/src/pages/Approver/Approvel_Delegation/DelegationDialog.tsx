import React, { useState, useEffect } from 'react';
import { Box, TextField, Grid, MenuItem, Button, Typography } from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import CustomDialog from '../../../components/Dialog/CustomDialog';
import CustomDatePicker from '../../../components/InputFields/InputDateField';
import { Delegation } from './DelegationDataGrid';
import { PostDaligationSave } from '../../../server/api/postDaligationSave';
import { authService } from '../../../services/api';

// Extend dayjs with customParseFormat plugin
dayjs.extend(customParseFormat);

const employee_id = parseInt(authService.getEmployeeId() || "0", 10);

interface AlertData {
  open: boolean;
  type: "success" | "error" | "warning";
  message: string;
}

interface DelegationDialogProps {
  open: boolean;
  onClose: () => void;
  employeeOptions: { value: number; label: string }[];
  selectedDelegation?: Delegation | null;
  onRefresh?: () => void;
  onAlert?: (alertData: AlertData) => void;
}

// Utility functions to convert between dayjs and Date with proper format handling
const dateToDayjs = (d: Date | null): Dayjs | null => (d ? dayjs(d) : null);
const dayjsToDate = (d: Dayjs | null): Date | null => (d ? d.toDate() : null);

// Helper function to parse date strings with known format
const parseDateString = (dateStr: string | null, format: string = 'DD-MM-YYYY'): Dayjs | null => {
  if (!dateStr) return null;

  // Try parsing with the specified format first
  const parsed = dayjs(dateStr, format, true); // true for strict parsing
  if (parsed.isValid()) {
    return parsed;
  }

  // Fallback to default parsing
  const fallback = dayjs(dateStr);
  return fallback.isValid() ? fallback : null;
};

const DelegationDialog: React.FC<DelegationDialogProps> = ({
  open,
  onClose,
  employeeOptions,
  selectedDelegation = null,
  onRefresh,
  onAlert
}) => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(null);
  const [toDate, setToDate] = useState<Dayjs | null>(null);
  const [delegatedTo, setDelegatedTo] = useState<number | null>(null);
  
  // Store original dates for edit mode restrictions
  const [originalFromDate, setOriginalFromDate] = useState<Dayjs | null>(null);
  const [originalToDate, setOriginalToDate] = useState<Dayjs | null>(null);

  const showAlert = (
    message: string,
    type: "success" | "error" | "warning" = "success"
  ) => {
    if (onAlert) {
      onAlert({ open: true, message, type });
    }
  };

  useEffect(() => {
    if (selectedDelegation && open) {
      // Parse dates with proper format handling
      const fromDateParsed = parseDateString(selectedDelegation.fromDate, 'DD-MM-YYYY') ||
        parseDateString(selectedDelegation.fromDate, 'YYYY-MM-DD');
      const toDateParsed = parseDateString(selectedDelegation.toDate, 'DD-MM-YYYY') ||
        parseDateString(selectedDelegation.toDate, 'YYYY-MM-DD');

      setFromDate(fromDateParsed);
      setToDate(toDateParsed);
      
      // Store original dates for validation
      setOriginalFromDate(fromDateParsed);
      setOriginalToDate(toDateParsed);

      // Find the employee ID from the delegatedTo string
      const selectedEmployee = employeeOptions.find(emp => emp.label === selectedDelegation.delegatedTo);
      setDelegatedTo(selectedEmployee ? selectedEmployee.value : null);
    } else if (open && !selectedDelegation) {
      // Clear form for new delegation
      setFromDate(null);
      setToDate(null);
      setDelegatedTo(null);
      
      // Clear original dates for new delegation
      setOriginalFromDate(null);
      setOriginalToDate(null);
    }
  }, [selectedDelegation, open, employeeOptions]);

  // Handle fromDate change with validation
  const handleFromDateChange = (newValue: Date | null) => {
    const newFromDate = dateToDayjs(newValue);
    setFromDate(newFromDate);
    
    // If toDate exists and new fromDate is after toDate, clear toDate
    if (newFromDate && toDate && newFromDate.isAfter(toDate)) {
      setToDate(null);
    }
  };

  // Handle toDate change with validation
  const handleToDateChange = (newValue: Date | null) => {
    const newToDate = dateToDayjs(newValue);
    setToDate(newToDate);
    
    // If fromDate exists and new toDate is before fromDate, clear fromDate (only in create mode)
    if (!isEditMode && newToDate && fromDate && newToDate.isBefore(fromDate)) {
      setFromDate(null);
    }
  };

  const handleSave = async () => {
    const selectedEmployee = employeeOptions.find(emp => emp.value === delegatedTo);

    const payload = {
      approval_delegation_id: selectedDelegation?.id || null,
      from_date: fromDate ? fromDate.format('YYYY-MM-DD') : null,
      to_date: toDate ? toDate.format('YYYY-MM-DD') : null,
      delegated_to_id: delegatedTo,
      delegated_by_id: parseInt(authService.getEmployeeId() || "0", 10),
    };

    console.log('Delegation Payload 23354:', payload);

    try {
      const response = await PostDaligationSave(payload);
      console.log('Delegation Save Response:', response);
      
      // Check if the response has a status_code field indicating an error
      if (response.status === 400 || response.data?.status_code === 400) {
        // Show the exact backend error message
        showAlert(response.data?.massage || "Failed to save delegation. Please try again.", "error");
        return; // Don't proceed with success logic
      }

      // Success case
      if (onRefresh) {
        onRefresh();
      }
      showAlert("Delegation saved successfully!", "success");
      handleClose();

    } catch (error: any) {
      console.error('Error saving delegation:', error);

      let errorMessage = "Failed to save delegation. Please try again.";

      // Try different ways to extract the error message
      if (error.response) {
        const errorData = error.response.data;
        
        // Check for your backend's error structure
        if (errorData?.massage) {
          errorMessage = errorData.massage;
        }
        // Check for alternative message fields
        else if (errorData?.message) {
          errorMessage = errorData.message;
        }
        // Check if the error data itself is a string
        else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      }
      // If no response, check error object directly
      else if (error.massage) {
        errorMessage = error.massage;
      }
      else if (error.message) {
        errorMessage = error.message;
      }

      console.log('Final error message to display:', errorMessage);
      showAlert(errorMessage, "error");
    }
  };

  const handleClose = () => {
    // Reset form data when closing
    setFromDate(null);
    setToDate(null);
    setDelegatedTo(null);
    setOriginalFromDate(null);
    setOriginalToDate(null);
    onClose();
  };

  const isFormValid = fromDate && toDate && delegatedTo;
  const isEditMode = !!selectedDelegation;

  // Get today's date for minimum date restrictions
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of day

  // Check if original fromDate is in the past
  const isOriginalFromDatePast = originalFromDate ? originalFromDate.isBefore(dayjs().startOf('day')) : false;

  // Determine if fromDate should be disabled in edit mode
  const isFromDateDisabled = isEditMode && isOriginalFromDatePast;

  // Get helper text for edit mode restrictions
  const getEditModeHelperText = () => {
    if (!isEditMode) return null;
    
    if (isOriginalFromDatePast) {
      return "Past start dates cannot be modified. You can modify the end date as needed.";
    } else {
      return "You can modify both start and end dates. Backend validation will ensure workflow integrity.";
    }
  };

  return (
    <CustomDialog
      open={open}
      onClose={handleClose}
      title={isEditMode ? "Edit Delegation" : "Add New Delegation"}
      fullWidth
      maxWidth="sm"
      contentSx={{ pb: 0 }}
      content={
        <Box sx={{ p: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <CustomDatePicker
                label="From Date"
                value={dayjsToDate(fromDate)}
                onChange={handleFromDateChange}
                format="dd-MM-yyyy"
                inputPadding="10.5px"
                clearable={!isFromDateDisabled} // Don't allow clearing if past date
                disabled={isFromDateDisabled} // Only disable if original fromDate is in the past
                minDate={
                  isEditMode 
                    ? (isOriginalFromDatePast ? undefined : today) // If past, no min restriction; if future, min is today
                    : today // For new delegations, min is today
                }
                maxDate={
                  toDate 
                    ? (dayjsToDate(toDate) ?? undefined) // Cannot be after toDate
                    : undefined
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <CustomDatePicker
                label="To Date"
                value={dayjsToDate(toDate)}
                onChange={handleToDateChange}
                format="dd-MM-yyyy"
                inputPadding="10.5px"
                clearable={true}
                minDate={
                  fromDate 
                    ? (dayjsToDate(fromDate) ?? undefined) // Cannot be before fromDate
                    : today // If no fromDate selected, minimum is today
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Delegated To"
                value={delegatedTo?.toString() || ""}
                onChange={(e) => setDelegatedTo(parseInt(e.target.value, 10))}
                placeholder="Select Approver"
                fullWidth
                size="small"
                select
                variant="outlined"
              >
                {employeeOptions.map((option) => (
                  <MenuItem
                    key={option.value}
                    value={option.value.toString()}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          
          {/* Helper text for edit mode */}
          {isEditMode && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
              <Typography variant="body2" color="info.contrastText">
                <strong>Edit Mode:</strong> {getEditModeHelperText()}
              </Typography>
            </Box>
          )}
        </Box>
      }
      actions={
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!isFormValid}
          >
            {isEditMode ? "Update Delegation" : "Save Delegation"}
          </Button>
        </Box>
      }
    />
  );
};

export default DelegationDialog;
