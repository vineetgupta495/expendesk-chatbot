import React from "react";
import { Box } from "@mui/material";

interface FieldWrapperProps {
  children: React.ReactNode;
}

const FieldWrapper: React.FC<FieldWrapperProps> = ({ children }) => {
  return (
    <Box
      sx={{
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: "linear-gradient(90deg, #1976d2, #42a5f5)",
          borderRadius: "4px 4px 0 0",
          opacity: 0,
          transition: "opacity 0.3s ease",
        },
        "&:hover::before": {
          opacity: 1,
        },
      }}
    >
      {children}
    </Box>
  );
};

export default FieldWrapper;