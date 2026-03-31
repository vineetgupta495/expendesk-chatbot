import React from "react";
import { Box, Stack, Button, Typography } from "@mui/material";

interface DeleteConfirmationDialogContentProps {
  onCancel: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationDialogContent: React.FC<DeleteConfirmationDialogContentProps> = ({
  onCancel,
  onConfirm,
}) => {
  return (
    <Box
      sx={{
        textAlign: "center"
      }}
    >
      <Typography variant="h6" gutterBottom>
        Confirm Delete
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Are you sure you want to delete this?
      </Typography>

      <Stack direction="row" spacing={2} justifyContent="center" mt={3}>
        <Button onClick={onCancel} variant="outlined" sx={{ textTransform: "none", fontWeight: "bold" }}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          color="error"
          variant="contained"
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Delete
        </Button>
      </Stack>
    </Box>
  );
};

export default DeleteConfirmationDialogContent;
