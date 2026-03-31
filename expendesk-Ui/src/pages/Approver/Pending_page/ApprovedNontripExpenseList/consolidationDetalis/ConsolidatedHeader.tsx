import React, { useState } from "react";
import {
  Box,
  useTheme,
} from "@mui/material";
import ConsolidationHeaderRow from "./ConsolidationHeaderRow";


interface ConsolidatedHeaderHeaderProps {
  onApprove: () => void;
  onReject: (row: any) => void;
  approvedAmount?: string;
  alreadyApprovedAmount?: string;
  submittedBy?: string;
  consolidation?: any;
  onApprovedAmountChange?: (value: number | string) => void;
  setOpenVoucherModal?: (open: boolean) => void;
  submittedDate?: string;
}

const ConsolidatedHeader: React.FC<ConsolidatedHeaderHeaderProps> = ({
  submittedBy,
  consolidation,
  onApprovedAmountChange,
  submittedDate
}) => {
  const theme = useTheme();
  const [openReasonDialog, setOpenReasonDialog] = useState(false);
  console.log("consolidation**", consolidation);
  const handleOpenReasonDialog = () => setOpenReasonDialog(true);
  const handleCloseReasonDialog = () => setOpenReasonDialog(false);
  const [openDelegationDialog, setOpenDelegationDialog] = useState(false);
  const [approvedAmountValue, setApprovedAmountValue] = useState<string>(
    consolidation.claimed_amount ?? ""
  );
  const handleOpenDelegationDialog = () => setOpenDelegationDialog(true);
  const handleCloseDelegationDialog = () => setOpenDelegationDialog(false);

  const isDelegated = consolidation?.delegated_by;
  const delegatedBy = consolidation?.delegated_by;

  const isExceeded =
    consolidation.claimed_amount !== undefined &&
    consolidation.eligibility_amount !== undefined &&
    consolidation.eligibility_amount !== null &&
    consolidation.claimed_amount > consolidation.eligibility_amount;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: { xs: 1, sm: 2 },
        alignItems: "center",
        justifyContent: "space-between",
        p: { xs: 0.5, sm: 0.5 },
        borderRadius: 2,
        mb: 2,
        border: `2px solid ${isExceeded ? theme.palette.error.main : theme.palette.success.main
          }`,
        minHeight: { xs: "auto", sm: "40px" },
        backgroundColor: (theme) =>
          isExceeded ? '#e6c0ba' : '#cbf5b3'
      }}
    >
      <ConsolidationHeaderRow
        consolidation={consolidation}
        submittedBy={submittedBy}
        submittedDate={submittedDate}
        isExceeded={isExceeded}
        approvedAmountValue={approvedAmountValue}
        setApprovedAmountValue={setApprovedAmountValue}
        onApprovedAmountChange={onApprovedAmountChange}
        isDelegated={isDelegated}
        delegatedBy={delegatedBy}
        openReasonDialog={openReasonDialog}
        handleOpenReasonDialog={handleOpenReasonDialog}
        handleCloseReasonDialog={handleCloseReasonDialog}
        openDelegationDialog={openDelegationDialog}
        handleOpenDelegationDialog={handleOpenDelegationDialog}
        handleCloseDelegationDialog={handleCloseDelegationDialog}
      />
    </Box>
  );
};

export default ConsolidatedHeader;
