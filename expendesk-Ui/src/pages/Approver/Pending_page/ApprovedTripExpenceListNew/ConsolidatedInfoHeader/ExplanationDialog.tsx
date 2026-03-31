import React from "react";
import { Box, Typography, IconButton } from "@mui/material";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import NewReleasesSharpIcon from "@mui/icons-material/NewReleasesSharp";
import { useTranslation } from "react-i18next";

type Props = {
  open: boolean;
  onClose: () => void;
  remarks: string;
};

const ExplanationDialog: React.FC<Props> = ({ open, onClose, remarks }) => {
  const {t} =useTranslation()
  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton size="small" sx={{ color: "warning.main" }}>
            <NewReleasesSharpIcon fontSize="small" />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            {t("generalConsolidation.explanation")}
          </Typography>
        </Box>
      }
      contentSx={{
        fontWeight: 500,
        fontSize: "1rem",
        lineHeight: 1.6,
        px: 2,
        py: 1,
        color: "text.primary",
        bgcolor: "grey.100",
        borderRadius: 2,
      }}
      content={remarks || "No exception reason available."}
      actions={null}
      maxWidth="sm"
      fullWidth
    />
  );
};

export default ExplanationDialog;
