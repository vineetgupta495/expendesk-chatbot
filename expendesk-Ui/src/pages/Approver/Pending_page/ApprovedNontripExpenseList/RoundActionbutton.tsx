// ConsolidationActions.tsx
import React from "react";
import { Box } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import RoundActionButton from "../../../../components/Button/RoundActionButton";


interface ConsolidationData {
  date: string;
  type: string;
  reason: string;
}

interface ConsolidationActionsProps {
  consolidation: ConsolidationData;
  onApprove: () => void;
  onReject: (row: any) => void;
}

const ConsolidationActionsButton: React.FC<ConsolidationActionsProps> = ({
  consolidation,
  onApprove,
  onReject,
}) => {
  return (
    <Box
      display="flex"
      alignItems="center"
      gap={1}
      sx={{
        flexShrink: 0,
        order: { xs: 1, sm: 0 },
        width: { xs: "100%", sm: "auto" },
        justifyContent: { xs: "flex-end", sm: "flex-end" },
      }}
    >
      <RoundActionButton
        title="Approve all Voucher under this consolidation"
        color="success"
        icon={<CheckCircleIcon sx={{ color: "white", fontSize: 18 }} />}
        onClick={onApprove}
        payload={{
          date: consolidation.date,
          type: consolidation.type,
          reason: consolidation.reason,
        }}
      />
      <RoundActionButton
        title="Reject all Voucher under this consolidation"
        color="error"
        icon={<CancelIcon sx={{ color: "white", fontSize: 18 }} />}
        onClick={onReject}
        payload={{
          date: consolidation.date,
          type: consolidation.type,
          reason: consolidation.reason,
        }}
      />
    </Box>
  );
};

export default ConsolidationActionsButton;
