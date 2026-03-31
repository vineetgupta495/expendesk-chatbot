// components/CustomDialog.tsx
import React from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Grid } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface InvDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
}

const InvDialog: React.FC<InvDialogProps> = ({
  open,
  title,
  onClose,
  actions,
  children,
  maxWidth = "md",
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth>
      <DialogTitle>
        <Grid container justifyContent="space-between" alignItems="center">
          <Grid item>{title}</Grid>
          <Grid item>
            {actions}
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Grid>
        </Grid>
      </DialogTitle>
      <DialogContent
        sx={{ padding: 2 }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default InvDialog;
