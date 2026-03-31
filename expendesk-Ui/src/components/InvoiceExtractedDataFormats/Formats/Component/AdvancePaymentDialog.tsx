import React, { useState, useEffect } from 'react';
import { Button, Box } from '@mui/material';
import CustomTextInputField from '../../../InputFields/InputTextField'; 
import CustomDialog from '../../../Dialog/CustomDialog';

interface AdvancePaymentDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  initialAmount?: number;
  isDisabled?: boolean;
}

const AdvancePaymentDialog: React.FC<AdvancePaymentDialogProps> = ({
  open,
  onClose,
  onConfirm,
  initialAmount = 0,
  isDisabled = false
}) => {
  const [advanceAmount, setAdvanceAmount] = useState<string>(initialAmount.toString());
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (open) {
      setAdvanceAmount(initialAmount.toString());
      setError('');
    }
  }, [open, initialAmount]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAdvanceAmount(value);
    
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleConfirm = () => {
    const amount = Number.parseFloat(advanceAmount);
    
    // Validation
    if (Number.isNaN(amount) || amount <= 0) {
      setError('Please enter a valid advance amount greater than 0');
      return;
    }
    
    onConfirm(amount);
    onClose();
  };

  const handleCancel = () => {
    setAdvanceAmount(initialAmount.toString());
    setError('');
    onClose();
  };

  const dialogContent = (
    <Box sx={{ minWidth: 300, py: 2 }}>
      <CustomTextInputField
        label="Advance Payment Amount"
        name="advance_amount"
        value={advanceAmount}
        onChange={handleAmountChange}
        required
        type="number"
        fullWidth
        disabled={isDisabled}
        error={!!error}
        helperText={error}
        inputPadding="10.5px"
        inputProps={{ min: 0, step: 0.01 }}
      />
    </Box>
  );

  const dialogActions = (
    <>
      <Button onClick={handleCancel} variant="outlined" color="secondary">
        Cancel
      </Button>
      <Button 
        onClick={handleConfirm} 
        variant="contained" 
        color="primary"
        disabled={isDisabled}
      >
        Confirm
      </Button>
    </>
  );

  return (
    <CustomDialog
      open={open}
      onClose={handleCancel}
      title="Enter Advance Payment Amount"
      content={dialogContent}
      actions={dialogActions}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown
    />
  );
};

export default AdvancePaymentDialog;