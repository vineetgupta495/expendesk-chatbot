import React from "react";
import { Box, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import NewReleasesSharpIcon from "@mui/icons-material/NewReleasesSharp";
import DelegationInfo from "../../../../../components/All_Dialog/DelegationInfo";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import { useTranslation } from "react-i18next";


interface ConsolidationDialogsProps {
  consolidation: any;
  openDelegationDialog: boolean;
  handleCloseDelegationDialog: () => void;
  openReasonDialog: boolean;
  handleCloseReasonDialog: () => void;
}

const ConsolidationDialogs: React.FC<ConsolidationDialogsProps> = ({
  consolidation,
  openDelegationDialog,
  handleCloseDelegationDialog,
  openReasonDialog,
  handleCloseReasonDialog,
}) => {
  const {t} =useTranslation()
  return (
    <>
      {/* Delegation Dialog */}
      {openDelegationDialog && (
        <CustomDialog
          open={openDelegationDialog}
          onClose={handleCloseDelegationDialog}
          title={
            <Box display="flex" alignItems="center" gap={1}>
              <PersonIcon color="primary" />
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", color: "primary.dark" }}
              >
                {t("nonTrip.DelegationDetails")}
              </Typography>
            </Box>
          }
          content={
            <DelegationInfo
              delegatedBy={consolidation.delegated_by}
              delegationOn={consolidation.delegation_on}
              delegationFromDate={consolidation.delegation_from_date}
              delegationToDate={consolidation.delegation_to_date}
            />
          }
          contentSx={{
            px: 3,
            py: 2,
            bgcolor: "grey.100",
            color: "text.primary",
            fontSize: "1rem",
            borderRadius: 2,
          }}
          actions={null}
          maxWidth="xs"
          fullWidth
        />
      )}

      {/* Remarks Dialog */}
      <CustomDialog
        open={openReasonDialog}
        onClose={handleCloseReasonDialog}
        title={
          <Box display="flex" alignItems="center" gap={1}>
            <NewReleasesSharpIcon  color="warning" />
            <Typography
              variant="h6"
              sx={{ fontWeight: "bold", color: "warning" }}
            >
              {t("nonTrip.Explanationtooltip")}
            </Typography>
          </Box>
        }
        contentSx={{
          fontWeight: 500,
          fontSize: "1rem",
          lineHeight: 1.6,
          px: 2,
          py: 1,
          color: "text.primary",
          bgcolor: "grey.100",
          borderRadius: 2,
        }}
        content={consolidation.remarks || "No Explanation available."}
        actions={null}
        maxWidth="sm"
        fullWidth
      />
    </>
  );
};

export default ConsolidationDialogs;
