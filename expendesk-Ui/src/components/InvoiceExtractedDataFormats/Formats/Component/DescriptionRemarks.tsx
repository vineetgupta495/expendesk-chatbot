
import React, { useState, useEffect } from 'react';
import { Button, TextField, Box, IconButton } from '@mui/material';
import SpeakerNotesTwoToneIcon from '@mui/icons-material/SpeakerNotesTwoTone';
import CustomDialog from '../../../Dialog/CustomDialog';
import CustomTooltip from '../../../ToolTip/ToolTip';
import { useTranslation } from 'react-i18next';

interface DescriptionRemarksProps {
  onSubmit: (remarks: string) => void;
  initialRemarks?: string;
  voucherId: string | number; // Add voucherId prop
}

const DescriptionRemarks: React.FC<DescriptionRemarksProps> = ({
  onSubmit,
  initialRemarks = '',
  voucherId
}) => {
  const [open, setOpen] = useState(false);
  const [remarks, setRemarks] = useState(initialRemarks);
  const { t } = useTranslation()
  // Update remarks when initialRemarks or voucherId changes
  useEffect(() => {
    setRemarks(initialRemarks);
  }, [initialRemarks, voucherId]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    // Reset to initial remarks when dialog is closed without submitting
    setRemarks(initialRemarks);
  };

  const handleSubmit = () => {
    onSubmit(remarks);
    handleClose();
  };

  const dialogContent = (
    <Box sx={{ width: '400px', p: 1 }}>
      <TextField
        fullWidth
        multiline
        rows={4}
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        placeholder={`${t("common.remarksforvoucher")} ${voucherId}...`}
        variant="outlined"
        label={`${t("common.RemarksVoucher")} ${voucherId}`} // Optional: Add label
      />
    </Box>
  );

  const dialogActions = (
    <>
      <Button onClick={handleClose} color="primary">
        {t("common.cancel")}
      </Button>
      <Button onClick={handleSubmit} color="primary" variant="contained">
        {t("common.submit")}
      </Button>
    </>
  );

  return (
    <>
      <CustomTooltip title={initialRemarks ? t("common.EditRemarks") : t("common.AddRemarks")}>
        <span>
          <IconButton
            color='secondary'
            onClick={handleOpen}
            size="small"
            sx={{ marginBottom: "10px" }}
          >
            <SpeakerNotesTwoToneIcon />
          </IconButton>
        </span>
      </CustomTooltip>
      <CustomDialog
        open={open}
        onClose={handleClose}
        title={`${t("common.RemarksVoucher")} ${voucherId}`}
        content={dialogContent}
        actions={dialogActions}
        maxWidth="sm"
      />
    </>
  );
};

export default DescriptionRemarks;