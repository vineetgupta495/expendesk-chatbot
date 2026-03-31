import { memo } from "react";
import { Box, Typography } from "@mui/material";

interface InfoFieldProps {
  label: string;
  value: string;
  valueProps?: any;
}

const InfoField = memo<InfoFieldProps>(({ label, value, valueProps = {} }) => {
  return (
    <Box sx={{ 
      display: "flex", 
      flexDirection: "column",
      minWidth: "fit-content",
      gap: 0.80 
    }}>
      <Typography
        variant="caption" 
        color="text.secondary"
        fontWeight={500}
        sx={{ 
          fontSize: "0.65rem",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          lineHeight: 1
        }}
      >
        {label}
      </Typography>
      <Typography 
        variant="body2" 
        fontWeight={600} 
        color="text.primary"
        sx={{ 
          fontSize: "0.875rem",
          lineHeight: 1.2
        }}
        {...valueProps}
      >
        {value}
      </Typography>
    </Box>
  );
});

InfoField.displayName = 'InfoField';
export default InfoField;
