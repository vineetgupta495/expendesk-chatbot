import React, { useState } from "react";
import { TextField, Button, Box } from "@mui/material";
import CustomDialog from "../Dialog/CustomDialog";
import { useTranslation } from "react-i18next";

interface RejectionDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirmReject: (rejectionReason: string) => void;
  // title?: string;
}

const RejectionDialog: React.FC<RejectionDialogProps> = ({
  open,
  onClose,
  onConfirmReject
}) => {
  const [comment, setComment] = useState<string>("");
const {t} =useTranslation()
  const handleConfirm = () => {
    onConfirmReject(comment);
    setComment(""); 
    onClose();
  };

  const handleCancel = () => {
    setComment(""); 
    onClose();
  };

  return (
    <CustomDialog
      open={open}
      onClose={handleCancel}
      title={t("common.RejectionReason")}
      maxWidth="sm"
      fullWidth
      content={
        <TextField
          label={t("common.RejectionReason")}
          placeholder="Please provide a reason for rejection..."
          multiline
          rows={4}
          fullWidth
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          sx={{
            '& .MuiInputLabel-root': {
              fontSize: '0.875rem',
            },
            '& .MuiInputBase-input': {
              fontSize: '0.875rem',
            },
          }}
        />
      }
      actions={
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            onClick={handleCancel}
            color="inherit"
            variant="outlined"
            size="small"
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirm}
            color="error"
            variant="contained"
            size="small"
            disabled={!comment.trim()} 
          >
            {t("common.button.ConfirmReject")}
          </Button>
        </Box>
      }
    />
  );
};

export default RejectionDialog;
