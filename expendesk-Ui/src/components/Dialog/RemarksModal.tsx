import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

interface RemarksModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (remarks: string) => void;
  initialRemarks?: string;
  // title?: string;
}

const RemarksModal: React.FC<RemarksModalProps> = ({
  open,
  onClose,
  onSave,
  initialRemarks = ''
}) => {
  const [remarks, setRemarks] = useState(initialRemarks);
const {t} =useTranslation();
  useEffect(() => {
    if (open) setRemarks(initialRemarks); // Reset on open
  }, [open, initialRemarks]);

  const handleSubmit = () => {
    onSave(remarks.trim());
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t("selfValidation.AddExplanation")}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label={t("selfValidation.Explanation")}
          type="text"
          fullWidth
          multiline
          minRows={3}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary" variant="outlined">
         {t("selfValidation.EditVouchersDialog.Cancel")}
        </Button>
        <Button
          onClick={handleSubmit}
          color="primary"
          variant="contained"
          disabled={!remarks.trim()}
        >
          {t("selfValidation.Submit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RemarksModal;
