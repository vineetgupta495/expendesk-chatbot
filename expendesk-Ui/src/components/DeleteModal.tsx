import React, { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

interface DeleteConfirmationProps {
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

const DeleteConfirmation: React.FC<DeleteConfirmationProps> = ({
  onCancel,
  onConfirm,
}) => {
  const [reason, setReason] = useState("");
  const { t } = useTranslation();

  return (
    <Box p={2} sx={{ overflowX: "hidden" }}>
      <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
       
        {t("deleteDelegationDialog.title")}
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" mb={2}>
        {t("deleteDelegationDialog.message")}
      </Typography>

      <TextField
        fullWidth
        label={t("deleteDelegationDialog.reasonLabel")}
        multiline
        rows={3}
        variant="outlined"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        sx={{ mb: 3 }}
      />

      <Box display="flex" justifyContent="flex-end" gap={1}>
        <Button variant="outlined" color="inherit" onClick={onCancel}>
         
          {t("deleteDelegationDialog.cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={() => onConfirm(reason)}
          disabled={!reason.trim()}
        >
          {t("deleteDelegationDialog.delete")}
        </Button>
      </Box>
    </Box>
  );
};

export default DeleteConfirmation;
