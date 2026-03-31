import React from "react";
import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

const IconCircle = styled(Box)(({ theme }) => ({
  width: 38,
  height: 38,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 22,
  color: "#fff",
  boxShadow: theme.shadows[3],
  background: theme.palette.primary.main,
}));

const StatusCardHeader = ({
  color,
  icon,
  status,
}: {
  color: string;
  icon: React.ReactNode;
  status: string;
}) => {
  return (
    <Box display="flex" alignItems="center" gap={1.5} px={0.8} pt={2}>
      <IconCircle sx={{ background: color }}>{icon}</IconCircle>
      <Typography variant="subtitle1" fontWeight={600}>
        {status}
      </Typography>
    </Box>
  );
};

export default StatusCardHeader;
