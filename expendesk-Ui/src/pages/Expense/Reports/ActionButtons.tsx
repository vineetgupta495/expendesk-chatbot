import React from 'react';
import { Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';

interface ActionButtonProps {
  onClick: () => void; // now required
  label?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ onClick, label = 'Back' }) => {
  const {t} =useTranslation()
  return (
    <Button
      variant="contained"
      color="primary"
      startIcon={<ArrowBackIcon />}
      onClick={onClick}
    >
      {t("common.Back")}
    </Button>
  );
};

export default ActionButton;
