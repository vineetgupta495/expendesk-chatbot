import React from "react";
import { Box, Typography } from "@mui/material";

interface EmptyRegistrationStateProps {
  message: string;
}

const EmptyRegistrationState: React.FC<EmptyRegistrationStateProps> = ({
  message,
}) => {
  return (
    <Box
      sx={{
        height: 300,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "1px dashed",
        borderColor: "grey.400",
        borderRadius: 2,
        bgcolor: "grey.50",
        color: "text.secondary",
        gap: 1,
        mt: 2,
      }}
    >
      <Typography variant="h6" color="text.primary">
        {message}
      </Typography>
    </Box>
  );
};

export default EmptyRegistrationState;