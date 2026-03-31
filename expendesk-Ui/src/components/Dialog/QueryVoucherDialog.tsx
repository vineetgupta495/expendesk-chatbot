import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  IconButton,
  Slide,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { TransitionProps } from '@mui/material/transitions';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="down" ref={ref} {...props} />;
});

interface QueryVoucherDialogProps {
  open: boolean;
  onClose: () => void;
  onSend: (comment: string) => void;
  voucherId:any;
}

const QueryVoucherDialog: React.FC<QueryVoucherDialogProps> = ({
  open,
  onClose,
  onSend,
  voucherId,
}) => {
  const [comment, setComment] = React.useState('');
  const { t } = useTranslation()
  const queryClient = useQueryClient();
  const handleSend = () => {
    onSend(comment);
          queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
    setComment('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} TransitionComponent={Transition} maxWidth="sm" fullWidth>
      <DialogTitle>
        {t('invoiceField.QuerymodalTitle')} #{voucherId}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <TextField
          label={t('invoiceField.Querymodallabel')}
          placeholder={t('invoiceField.Querymodalplaceholder')}
          multiline
          rows={4}
          fullWidth
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t('common.cancel')}
        </Button>
        <Button
          onClick={handleSend}
          color="primary"
          variant="contained"
          disabled={comment.trim() === ''}
        >
          {t('common.button.Send')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QueryVoucherDialog;
