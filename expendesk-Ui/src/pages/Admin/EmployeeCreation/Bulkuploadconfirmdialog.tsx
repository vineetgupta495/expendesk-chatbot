import React from "react";
import { Box, Typography, Button } from "@mui/material";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import UploadFileIcon from "@mui/icons-material/UploadFile";

interface BulkUploadConfirmDialogProps {
  open: boolean;
  file: File | null;
  onConfirm: () => void;
  onCancel: () => void;
  t: (key: string) => string;
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const BulkUploadConfirmDialog: React.FC<BulkUploadConfirmDialogProps> = ({
  open,
  file,
  onConfirm,
  onCancel,
  t,
}) => {
  return (
    <CustomDialog
      open={open}
      onClose={onCancel}
      title={t("employeeCreation.ConfirmUpload") || "Confirm File Upload"}
      fullWidth
      maxWidth="xs"
      content={
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            py: 1,
            px: 2,
          }}
        >
          {/* Icon */}
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #e3f2fd, #bbdefb)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UploadFileIcon sx={{ fontSize: 28, color: "#1565c0" }} />
          </Box>

          {/* Message */}
          <Typography variant="body1" fontWeight={500} textAlign="center">
            {t("employeeCreation.UploadConfirmText") ||
              "Are you sure you want to upload this file?"}
          </Typography>

          {/* File info card */}
          {file && (
            <Box
              sx={{
                width: "100%",
                p: 1.5,
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.1)",
                background: "rgba(0,0,0,0.02)",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <UploadFileIcon sx={{ color: "text.secondary", fontSize: 20 }} />
              <Box sx={{ overflow: "hidden" }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  noWrap
                  title={file.name}
                >
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatFileSize(file.size)}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Actions */}
          <Box sx={{ display: "flex", gap: 1.5, width: "100%", mt: 1 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={onCancel}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {t("common.cancel") || "Cancel"}
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={onConfirm}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {t("common.upload") || "Upload"}
            </Button>
          </Box>
        </Box>
      }
    />
  );
};

export default BulkUploadConfirmDialog;