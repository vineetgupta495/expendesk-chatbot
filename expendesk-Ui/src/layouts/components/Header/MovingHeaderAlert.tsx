import React from "react";
import {
  Box,
  Typography,
  IconButton,
  useTheme
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CommentIcon from "@mui/icons-material/Comment";

interface MovingHeaderAlertProps {
  count: number;
  onClickIcon?: () => void;
  onClose?: () => void;
}

const MovingHeaderAlert: React.FC<MovingHeaderAlertProps> = ({
  count,
  onClickIcon,
  onClose,
}) => {
  const theme = useTheme();

  if (count === 0) return null;

  return (
    <Box
      sx={{
        width: "100%",
        backgroundColor: theme.palette.primary.main,
        color: "#fff",
        overflow: "hidden",
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
        position: "relative",
        height: "32px",
      }}
    >
      {/* Moving content */}
      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          paddingLeft: "100%",
          animation: "tickerMove 18s linear infinite",

          "@keyframes tickerMove": {
            "0%": {
              transform: "translateX(0%)",
            },
            "100%": {
              transform: "translateX(-100%)",
            },
          },
        }}
      >
        <ErrorOutlineIcon fontSize="small" />

        {/* Text part */}
        <Typography variant="body2" display="inline">
          You have <strong>{count}</strong> queried voucher
          {count > 1 ? "s" : ""}. Click the
        </Typography>

        {/* Inline comment icon */}
        <IconButton
          size="small"
          onClick={onClickIcon}
          sx={{
            p: 0.3,
            mx: 0.5,
            verticalAlign: "middle",
            color: "white",

            "&:hover": {
              backgroundColor: "rgba(255,255,255,0.2)",
            },
          }}
        >
          <CommentIcon fontSize="small" />
        </IconButton>

        <Typography variant="body2" display="inline">
          icon to review.
        </Typography>
      </Box>

      {/* Close button */}
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
        sx={{
          position: "absolute",
          right: 4,
          color: "white",
        }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default MovingHeaderAlert;
