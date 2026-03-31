import React from "react";
import { Box, Typography } from "@mui/material";

interface DuplicateWarningProps {
  is_report: boolean;
  duplicate: boolean;
}

const DuplicateWarning: React.FC<DuplicateWarningProps> = ({
  is_report,
  duplicate,
}) => {
  if (!is_report || !duplicate) return null;

  return (
    <Box mb={1}>
      <Typography color="error" variant="subtitle2" fontWeight={600}>
        ⚠️ This Is a Duplicate Bill
      </Typography>
    </Box>
  );
};

export default DuplicateWarning;
