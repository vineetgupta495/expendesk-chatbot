import React from 'react';
import { Button, Typography, Box } from '@mui/material';
import WarningTwoToneIcon from '@mui/icons-material/WarningTwoTone';
import CustomDialog from '../../../Dialog/CustomDialog'; // Adjust path as needed
import { useTranslation } from 'react-i18next';

interface SubmissionConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message?: string;
  subMessage?: string;
}

const SubmissionConfirmationDialog: React.FC<SubmissionConfirmationDialogProps> = ({
  open,
  onConfirm,
  onCancel,
}) => {
  const {t} =useTranslation()
  const dialogTitle = (
    <Box display="flex" alignItems="center" gap={1}>
      <WarningTwoToneIcon color="warning" />
      <Typography variant="h6" component="span">
       { t("selfValidation.ConfirmSubmission")}
      </Typography>
    </Box>
  );

  const dialogContent = (
    <Box>
      <Typography variant="body1" gutterBottom color="error">
       { t("selfValidation.ConfirmationMessage")}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t("selfValidation.ConfirmationSubMessage")}
      </Typography>
    </Box>
  );

  const dialogActions = (
    <Box display="flex" gap={2}>
      <Button 
        variant="outlined" 
        onClick={onCancel}
        color="secondary"
      >
         {t("selfValidation.Cancel")}
      </Button>
      <Button 
        variant="contained" 
        onClick={onConfirm}
        color="primary"
      >
       {t("selfValidation.OK")}
      </Button>
    </Box>
  );

  return (
    <CustomDialog
      open={open}
      onClose={onCancel}
      title={dialogTitle}
      content={dialogContent}
      actions={dialogActions}
      maxWidth="sm"
      disableEscapeKeyDown={true}
    />
  );
};

export default SubmissionConfirmationDialog;
