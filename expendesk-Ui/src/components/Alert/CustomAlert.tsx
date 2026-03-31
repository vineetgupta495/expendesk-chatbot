
import React from 'react';
import { Alert, AlertColor, Snackbar } from '@mui/material';

interface CustomAlertProps {
  open: boolean;
  type: AlertColor; 
  message: string;
  onClose: () => void;
  duration?: number; 
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  open,
  type,
  message,
  onClose,
  duration = 5000, 
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert onClose={onClose} severity={type} variant="filled" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default CustomAlert;
