import React, { useState } from "react";
import { TextField, Button, Box } from "@mui/material";
import CustomDialog from "../Dialog/CustomDialog";

interface QueryDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirmsendQuery: (rejectionReason: string) => void;
  title?: string;
}

const QueryDialog: React.FC<QueryDialogProps> = ({
  open,
  onClose,
  onConfirmsendQuery,
  title = "Rejection Reason"
}) => {
  const [comment, setComment] = useState<string>("");

  const handleConfirm = () => {
    onConfirmsendQuery(comment);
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
      title={title}
      maxWidth="sm"
      fullWidth
      content={
        <TextField
          label="Query"
          placeholder="Please provide your query..."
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
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            color="success"
            variant="contained"
            size="small"
            disabled={!comment.trim()}
          >
            Send Query
          </Button>
        </Box>
      }
    />
  );
};

export default QueryDialog;
