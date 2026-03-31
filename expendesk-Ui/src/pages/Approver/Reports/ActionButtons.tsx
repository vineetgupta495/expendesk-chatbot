import React from 'react';
import { Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface ActionButtonProps {
  onClick: () => void; // now required
  label?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ onClick, label = 'Back' }) => {
  return (
    <Button
      variant="contained"
      color="primary"
      startIcon={<ArrowBackIcon />}
      onClick={onClick}
    >
      {label}
    </Button>
  );
};

export default ActionButton;
