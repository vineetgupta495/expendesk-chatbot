import React, { useState, useEffect } from "react";
import {
  Box,
  IconButton,
} from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import ImageIcon from "@mui/icons-material/Image";
import MainCard from "../MainCard/MainCard";
import InvoicePhotoDialog from "../InvoiceShowingBiggerView/InvoiceViewDialog";
import { useTranslation } from "react-i18next";

interface InvoiceVisualizationProps {
  image?: string; // base64 encoded string
  filename?: string;
}

const InvoiceVisualization: React.FC<InvoiceVisualizationProps> = ({ image, filename }) => {
  const [openModal, setOpenModal] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [imageError, setImageError] = useState(false);
  const { t } = useTranslation();

  const isPDF = filename?.toLowerCase().endsWith(".pdf");

  useEffect(() => {
    setImageError(false);
  }, [image]);

  const handleViewImage = () => setOpenModal(true);
  const handleCloseModal = () => {
    setOpenModal(false);
    setZoomLevel(100);
  };

  const handleZoomIn = () => setZoomLevel((prev) => prev + 25);
  const handleZoomOut = () =>
    setZoomLevel((prev) => (prev > 25 ? prev - 25 : prev));

  return (
    <>
      <MainCard
        sx={{
          borderRadius: 0,
          padding: 0,
          height: "100%",
          overflowY: "auto",
          overflowX: "auto",
        }}
      >
        {image && !imageError ? (
          <>
            <Box sx={{ mt: 0, textAlign: "center", padding: 0 }}>
              <IconButton onClick={handleZoomIn}>
                <ZoomInIcon />
              </IconButton>
              <IconButton onClick={handleZoomOut}>
                <ZoomOutIcon />
              </IconButton>
              <IconButton onClick={handleViewImage}>
                <FullscreenIcon />
              </IconButton>
            </Box>

            <MainCard
              sx={{
                borderRadius: 0,
                height: "100%",
                padding: "0px",
                overflowX: "auto",
                overflowY: "auto",
              }}
            >
              <div
                style={{
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: "top",
                  transition: "transform 0.1s ease-out",
                  textAlign: "center",
                  position: "relative",
                }}
              >
                {isPDF ? (
                  <iframe
                    src={image}
                    title="PDF Viewer"
                    width="100%"
                    style={{
                      border: "none",
                      height: "calc(100vh - 200px)",
                      minHeight: "400px",
                      display: "block",
                    }}
                  />
                ) : (
                  <img
                    src={image}
                    alt="Invoice"
                    style={{
                      width: "50%",
                      height: "100%",
                      cursor: "pointer",
                    }}
                  />
                )}
              </div>
            </MainCard>

            {openModal && (
              <InvoicePhotoDialog
                image={image || ""}
                filename={filename || ""}
                open={openModal}
                handleClose={handleCloseModal}
              />
            )}
          </>
        ) : (
          // Empty State with ImageIcon
          <Box
            sx={{
              height: 200,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              border: "1px dashed",
              borderColor: "grey.400",
              borderRadius: 2,
              bgcolor: "grey.50",
              color: "text.secondary",
              mt: 2,
              gap: 1,
            }}
          >
            <ImageIcon
              sx={{
                fontSize: 42,
                color: "grey.400",
                mb: 1,
              }}
            />
            <Box>
              <span
                style={{
                  fontWeight: 600,
                  fontSize: "1rem",
                  color: "#666",
                }}
              >
                {t("common.Nobill")}
              </span>
            </Box>
            <Box>
              <span
                style={{
                  fontSize: "0.9rem",
                  color: "#999",
                }}
              >
                {t("common.Nomessage")}
              </span>
            </Box>
          </Box>
        )}
      </MainCard>
    </>
  );
};

export default InvoiceVisualization;