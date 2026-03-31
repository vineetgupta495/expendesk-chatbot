import { Box, Typography } from "@mui/material";
import { CheckCircle, Circle } from "@mui/icons-material";

interface RuleRowProps {
  met: boolean;
  label: string;
}

export const RuleRow = ({ met, label }: RuleRowProps) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, mb: 0.3 }}>
    {met
      ? <CheckCircle sx={{ fontSize: 13, color: "#66bb6a" }} />
      : <Circle sx={{ fontSize: 13, color: "#bbb" }} />}
    <Typography variant="caption" sx={{ color: met ? "#66bb6a" : "#999", transition: "color .2s" }}>
      {label}
    </Typography>
  </Box>
);