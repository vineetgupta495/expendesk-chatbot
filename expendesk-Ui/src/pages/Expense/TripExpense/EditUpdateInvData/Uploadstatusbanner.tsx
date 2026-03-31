import React, { useEffect, useRef } from "react";
import { Box, Stack, Typography, LinearProgress, keyframes, useTheme } from "@mui/material";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import FileUploadIcon from "@mui/icons-material/FileUpload";

/* ── Keyframe animations ─────────────────────────────────────────────────── */
const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(59,130,246,0.25); }
  50%       { box-shadow: 0 0 0 8px rgba(59,130,246,0); }
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const successPop = keyframes`
  0%   { transform: scale(0.7); opacity: 0; }
  60%  { transform: scale(1.15); }
  100% { transform: scale(1); opacity: 1; }
`;

/* ── Props ───────────────────────────────────────────────────────────────── */
interface UploadStatusBannerProps {
  saved: number;
  total: number;
  complete: boolean;
}

/* ── Component ───────────────────────────────────────────────────────────── */
const UploadStatusBanner: React.FC<UploadStatusBannerProps> = ({
  saved,
  total,
  complete,
}) => {
  const theme = useTheme();

  const primary      = theme.palette.primary.main;
  const primaryDark  = theme.palette.primary.dark;
  const primaryLight = theme.palette.primary.light;

  const secondary      = theme.palette.secondary.main;
  const secondaryDark  = theme.palette.secondary.dark;
  const secondaryLight = theme.palette.secondary.light;

  const color      = complete ? secondary      : primary;
  const colorDark  = complete ? secondaryDark  : primaryDark;
  const colorLight = complete ? secondaryLight : primaryLight;

  const progress = total > 0 ? Math.round((saved / total) * 100) : 0;
  const prevComplete = useRef(false);

  useEffect(() => {
    prevComplete.current = complete;
  }, [complete]);

  return (
    <Box
      sx={{
        // mx: 2,
        my: 1.5,
        // borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid",
        borderColor: `${color}55`,
        background: `linear-gradient(135deg, ${color}10 0%, ${color}1A 100%)`,
        backdropFilter: "blur(8px)",
        animation: !complete
          ? `${slideUp} 0.35s cubic-bezier(0.22,1,0.36,1) both, ${pulseGlow} 2.5s ease-in-out infinite`
          : `${slideUp} 0.35s cubic-bezier(0.22,1,0.36,1) both`,
        transition: "border-color 0.4s, background 0.4s",
      }}
    >
      {/* ── Top stripe ── */}
      <Box
        sx={{
          height: "3px",
          background: `linear-gradient(90deg, ${colorDark}, ${color}, ${colorLight})`,
          backgroundSize: "200% 100%",
          animation: complete ? "none" : "shimmer 1.8s linear infinite",
          "@keyframes shimmer": {
            "0%":   { backgroundPosition: "200% center" },
            "100%": { backgroundPosition: "-200% center" },
          },
          transition: "background 0.5s",
        }}
      />

      {/* ── Body ── */}
      <Box sx={{ px: 2.5, pt: 1.5, pb: complete ? 1.5 : 1 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          {/* Icon + label */}
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: `${color}1A`,
                border: "1px solid",
                borderColor: `${color}40`,
                animation: complete
                  ? `${successPop} 0.45s cubic-bezier(0.22,1,0.36,1) both`
                  : "none",
                flexShrink: 0,
                transition: "all 0.4s",
              }}
            >
              {complete ? (
                <TaskAltIcon sx={{ fontSize: 20, color }} />
              ) : (
                <FileUploadIcon sx={{ fontSize: 20, color }} />
              )}
            </Box>

            <Box>
              <Typography
                variant="body2"
                fontWeight={700}
                sx={{
                  color: colorDark,
                  letterSpacing: "0.01em",
                  lineHeight: 1.3,
                  transition: "color 0.4s",
                }}
              >
                {complete
                  ? "All files uploaded successfully"
                  : "Uploading in background…"}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: `${colorDark}AA`,
                  letterSpacing: "0.02em",
                  transition: "color 0.4s",
                }}
              >
                {complete
                  ? `${total} voucher${total !== 1 ? "s" : ""} ready to review`
                  : `${saved} of ${total} file${total !== 1 ? "s" : ""} done`}
              </Typography>
            </Box>
          </Stack>

          {/* Counter pill */}
          <Box
            sx={{
              minWidth: 56,
              textAlign: "center",
              px: 1.5,
              py: 0.6,
              borderRadius: "999px",
              bgcolor: `${color}1A`,
              border: "1px solid",
              borderColor: `${color}44`,
              transition: "all 0.4s",
            }}
          >
            <Typography
              variant="caption"
              fontWeight={800}
              sx={{
                color: colorDark,
                letterSpacing: "0.04em",
                fontSize: "0.80rem",
              }}
            >
              {progress}%
            </Typography>
          </Box>
        </Stack>

        {/* Progress bar — hidden when complete */}
        {!complete && (
          <Box sx={{ mt: 1.5 }}>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 6,
                borderRadius: 999,
                bgcolor: `${color}20`,
                "& .MuiLinearProgress-bar": {
                  borderRadius: 999,
                  background: theme.palette.secondary.main,
                  transition: "transform 0.5s cubic-bezier(0.4,0,0.2,1)",
                },
              }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default UploadStatusBanner;