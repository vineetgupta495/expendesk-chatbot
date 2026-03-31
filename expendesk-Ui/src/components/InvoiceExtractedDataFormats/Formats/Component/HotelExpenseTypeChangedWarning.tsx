import React from "react";
import { Alert, AlertTitle, Box } from "@mui/material";
import WarningIcon from '@mui/icons-material/Warning';

interface HotelExpenseTypeChangedWarningProps {
  show: boolean;
}

const HotelExpenseTypeChangedWarning: React.FC<HotelExpenseTypeChangedWarningProps> = ({ show }) => {
  if (!show) {
    return null;
  }

  return (
    <Box sx={{ mb: 2 }}>
      <Alert 
        severity="warning" 
        icon={<WarningIcon fontSize="inherit" />}
        sx={{
          backgroundColor: '#fff3cd',
          borderColor: '#ffeaa7',
          color: '#856404',
          '& .MuiAlert-icon': {
            color: '#ff9800'
          }
        }}
      >
        <AlertTitle sx={{ fontWeight: 'bold' }}>
         Potential Expense Type Changed
        </AlertTitle>
         The uploaded invoice's expense type is potentially <strong>Hotel</strong>. Consider uploading this under a trip
      </Alert>
    </Box>
  );
};

export default HotelExpenseTypeChangedWarning;
