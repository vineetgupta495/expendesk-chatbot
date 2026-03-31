import React, { ReactNode, forwardRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
  SlideProps,
  IconButton,
  Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { SxProps, Theme } from "@mui/material/styles";

interface CustomDialogProps {
  open: boolean;
  onClose: (event?: any, reason?: any) => void;
  title?: ReactNode;
  content: ReactNode;
  actions?: ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  disableEscapeKeyDown?: boolean;
  contentSx?: SxProps<Theme>;
  fullScreen?: boolean;
  fullWidth?: boolean;
  showCloseIcon?: boolean;
  titleBarColor?: string;
  headerAction?: ReactNode; // NEW PROP
}

const Transition = forwardRef(function Transition(
  props: SlideProps,
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const CustomDialog: React.FC<CustomDialogProps> = ({
  open,
  onClose,
  title,
  content,
  actions,
  maxWidth,
  disableEscapeKeyDown,
  contentSx,
  fullScreen = false,
  fullWidth = false,
  showCloseIcon = true,
  titleBarColor,
  headerAction,
}) => {
  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={onClose}
      maxWidth={maxWidth}
      fullScreen={fullScreen}
      fullWidth={fullWidth}
      disableEscapeKeyDown={disableEscapeKeyDown}
    >
      {/* Title and Close Icon */}
      {titleBarColor ? (
        <Box
          sx={{
            background: titleBarColor || "#1976d2",
            px: 2,
            py: 1,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <DialogTitle
            sx={{
              p: 0,
              m: 0,
              color: "inherit",
              fontWeight: 600,
              fontSize: "1rem",
              flex: 1,
            }}
          >
            {title}
          </DialogTitle>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {headerAction && (
              <Box sx={{ color: "#fff" }}>{headerAction}</Box>
            )}
            {showCloseIcon && (
              <IconButton
                aria-label="close"
                onClick={onClose}
                sx={{
                  color: "#fff",
                }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            pt: 2,
            position: "relative",
          }}
        >
          {title && (
            <DialogTitle sx={{ p: 0, m: 0, flex: 1 }}>{title}</DialogTitle>
          )}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {headerAction && <Box>{headerAction}</Box>}
            {showCloseIcon && (
              <IconButton
                aria-label="close"
                onClick={onClose}
                sx={{
                  color: (theme) => theme.palette.grey[500],
                }}
              >
                <CloseIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      )}

      {/* Dialog Content */}
      <DialogContent sx={contentSx}>{content}</DialogContent>

      {/* Dialog Actions */}
      {actions && (
        <DialogActions sx={{ justifyContent: "flex-end" }}>
          {actions}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default CustomDialog;
