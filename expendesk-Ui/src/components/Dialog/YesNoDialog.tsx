import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ConfirmContext {
  source?: string;
  data?: any;
}

interface ConfirmYesNoDialogProps {
  open: boolean;
  onClose: () => void;
  onYes?: (context?: ConfirmContext) => void;
  onNo?: () => void;
  title?: string;
  message?: string;
  context?: ConfirmContext;
}

const ConfirmYesNoDialog: React.FC<ConfirmYesNoDialogProps> = ({
  open,
  onClose,
  onYes,
  onNo,
  title,
  message,
  context,
}) => {
  const { t } = useTranslation();

  const handleYesClick = () => {
    onYes?.(context);
    onClose();
  };

  const handleNoClick = () => {
    onNo?.();
    onClose();
  };

  const displayMessage =
    message ||
    t('common.confirmMessage') ||
    'Are you sure you want to continue?';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title || t('common.confirmation')}</DialogTitle>

      <DialogContent>
        <Typography>{displayMessage}</Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleNoClick} color="inherit">
          {t('common.cancel')}
        </Button>

        <Button
          onClick={handleYesClick}
          color="primary"
          variant="contained"
        >
          {t('common.okay')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmYesNoDialog;
