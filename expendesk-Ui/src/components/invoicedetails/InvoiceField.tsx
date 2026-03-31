import React from 'react';
import {
  Grid,
  Stack,
  Avatar,
  Box,
  Typography,
  Tooltip
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import iconMap from './iconMap';
import { useTranslation } from "react-i18next";
import { formatDate } from '../formatDate';

interface InvoiceFieldProps {
  label: string;
  value: any;
  highlight?: boolean;
  labelColor?: string;
  valueColor?: string;
  changed?: boolean;
  originalValue?: string | number | null;
}

const InvoiceField: React.FC<InvoiceFieldProps> = ({
  label,
  value,
  highlight = false,
  labelColor,
  valueColor,
  changed = false,
  originalValue = null,
}) => {
  const { t } = useTranslation();

  const isHighlighted = highlight || changed;

  const finalLabelColor = labelColor
    ? labelColor
    : isHighlighted
      ? "warning.main"
      : "text.secondary";

  const finalValueColor = valueColor
    ? valueColor
    : isHighlighted
      ? "warning.main"
      : "text.primary";

  const animationStyle = isHighlighted
    ? {
      transition: "all 0.3s ease-in-out",
      animation: "pulseHighlight 1.2s ease-in-out 2",
    }
    : { transition: "all 0.3s ease-in-out" };

  return (
    <Grid
      item
      xs={4}
      sx={{
        position: "relative",
        overflow: "visible",
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={animationStyle}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            bgcolor: isHighlighted ? "#fdecea" : "#efeafd",
            color: isHighlighted ? "#ff9800" : "#6c3fcf",
            fontSize: 14,
            transition: "background 0.3s ease, color 0.3s ease",
          }}
        >
          {iconMap[label] ?? "•"}
        </Avatar>

        <Box>
          <Typography
            variant="caption"
            color={finalLabelColor}
            sx={{
              fontSize: "0.7rem",
              lineHeight: 1,
              fontWeight: isHighlighted ? 600 : 500,
              transition: "color 0.3s ease, font-weight 0.3s ease",
            }}
          >
            {t(label)}
          </Typography>

          <Typography
            variant="body2"
            color={finalValueColor}
            fontWeight={isHighlighted ? 700 : 500}
            sx={{
              fontSize: "0.78rem",
              lineHeight: 1.2,
              wordBreak: "break-word",
              transition: "color 0.3s ease, font-weight 0.3s ease",
            }}
          >
            {value ?? "—"}
          </Typography>
        </Box>
      </Stack>

      {changed && originalValue !== null && (
        <Tooltip
          title={(() => {
            try {
              const labelKey = label.toLowerCase();
              const formattedValue =
                labelKey.includes("invoice_date") ||
                  labelKey.includes("invoicedate")
                  ? formatDate(String(originalValue))
                  : String(originalValue);
              return `Original: ${formattedValue}`;
            } catch (error) {
              console.error("Tooltip format error:", error);
              return `Original: ${originalValue}`;
            }
          })()}
          arrow
          placement="top"
        >
          <InfoOutlinedIcon
            sx={{
              position: "absolute",
              right: 6,
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: 14,
              color: "#ff9800",
              cursor: "pointer",
              pointerEvents: "auto",
              zIndex: 2,
            }}
          />
        </Tooltip>
      )}

      <style>
        {`
          @keyframes pulseHighlight {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.03); opacity: 0.9; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </Grid>
  );
};

export default InvoiceField;