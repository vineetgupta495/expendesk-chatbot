import React, { useState } from "react";
import { Box, IconButton } from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import InvDialog from "../Dialog/InvDialog";
import { useTranslation } from "react-i18next";

interface InvoicePhotoDialogProps {
  image: string;
  filename: string;
  open: boolean;
  handleClose: () => void;
}

const InvoicePhotoDialog: React.FC<InvoicePhotoDialogProps> = ({ image, filename, open, handleClose }) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const { t } = useTranslation();
  const isPDF = filename.toLowerCase().endsWith(".pdf");

  const handleZoomIn = () => setZoomLevel((prev) => prev + 20);
  const handleZoomOut = () => setZoomLevel((prev) => (prev > 100 ? prev - 20 : prev));

  const closeInvoiceDialog = () => {
    setZoomLevel(100);
    handleClose();
  };

  return (
    <InvDialog
      open={open}
      title={t("common.InvoiceImage")}
      onClose={closeInvoiceDialog}
      actions={
        <>
          <IconButton onClick={handleZoomIn}>
            <ZoomInIcon />
          </IconButton>
          <IconButton onClick={handleZoomOut}>
            <ZoomOutIcon />
          </IconButton>
        </>
      }
    >
      <Box
        sx={{
          overflow: "hidden",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        {isPDF ? (
          <iframe
            src={image}
            title="Invoice PDF"
            width="100%"
            style={{
              border: "none",
              height: "calc(100vh - 250px)",
              minHeight: "500px",
              display: "block",
            }}
          />
        ) : (
          <div
            role="button"
            aria-label="Zoomed invoice image"
            tabIndex={0}
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: "center",
              position: "relative",
              userSelect: "none",
            }}
          >
            <Box
              component="img"
              src={image}
              alt="Invoice"
              sx={{
                maxWidth: "100%",
                maxHeight: "100%",
                pointerEvents: "none",
              }}
            />
          </div>
        )}
      </Box>
    </InvDialog>
  );
};

export default InvoicePhotoDialog;