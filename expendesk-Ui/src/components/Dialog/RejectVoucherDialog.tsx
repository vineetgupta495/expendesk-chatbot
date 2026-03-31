import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Divider,
} from '@mui/material';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface RejectVoucherDialogProps {
  open: boolean;
  onClose: () => void;
  onReject: (reason: string) => void;
  voucherId?: any;
  title?: string;   // ← optional override
  message?: string; // ← optional description shown above the text field
}

const RejectVoucherDialog = ({
  open,
  onClose,
  onReject,
  voucherId,
  title,
  message,
}: RejectVoucherDialogProps) => {
  const [reason, setReason] = useState('');
  const { t } = useTranslation();

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onReject(reason);
    setReason('');
    onClose();
  };

  useEffect(() => {
    if (!open) setReason('');
  }, [open]);

  const dialogTitle = title
    ?? `${t('invoiceField.rejectmodaltitle')}${voucherId ? ` (ID: ${voucherId})` : ''}`;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{dialogTitle}</DialogTitle>
      <Divider />
      <DialogContent>
        {message && (
          <p style={{ marginTop: 0, marginBottom: 12, color: 'rgba(0,0,0,0.6)', fontSize: '0.875rem' }}>
            {message}
          </p>
        )}
        <TextField
          label={t('invoiceField.rejectmodalabel')}
          multiline
          minRows={3}
          fullWidth
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t('invoiceField.rejectplaceholder')}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="error"
          disabled={!reason.trim()}
        >
          {t('common.button.Reject')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RejectVoucherDialog;