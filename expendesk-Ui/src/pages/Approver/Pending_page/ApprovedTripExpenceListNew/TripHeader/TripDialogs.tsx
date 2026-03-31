import { memo } from "react";
import { Box, Typography } from "@mui/material";
import CommentIcon from "@mui/icons-material/Comment";
import PersonIcon from "@mui/icons-material/Person";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import DelegationInfo from "../../../../../components/All_Dialog/DelegationInfo";

interface TripDialogsProps {
  openReasonDialog: boolean;
  openDelegationDialog: boolean;
  onCloseReasonDialog: () => void;
  onCloseDelegationDialog: () => void;
  exceptionReason: string;
  tripDto: any;
}

const TripDialogs = memo<TripDialogsProps>(({
  openReasonDialog,
  openDelegationDialog,
  onCloseReasonDialog,
  onCloseDelegationDialog,
  exceptionReason,
  tripDto,
}) => {
  return (
    <>
      {/* Trip Remarks Modal - only render when open */}
      {openReasonDialog && (
        <CustomDialog
          open={openReasonDialog}
          onClose={onCloseReasonDialog}
          title={
            <Box display="flex" alignItems="center" gap={1}>
              <CommentIcon color="primary" />
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", color: "primary.main" }}
              >
                View Trip Remarks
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
          content={exceptionReason || "No exception reason available."}
          actions={null}
          maxWidth="sm"
          fullWidth
        />
      )}

      {/* Delegation Dialog - only render when open */}
      {openDelegationDialog && (
        <CustomDialog
          open={openDelegationDialog}
          onClose={onCloseDelegationDialog}
          title={
            <Box display="flex" alignItems="center" gap={1}>
              <PersonIcon color="primary" />
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", color: "primary.dark" }}
              >
                Delegation Details
              </Typography>
            </Box>
          }
          content={
            <DelegationInfo
              delegatedBy={tripDto.delegated_by}
              delegationOn={tripDto.delegation_on}
              delegationFromDate={tripDto.delegation_from_date}
              delegationToDate={tripDto.delegation_to_date}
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
    </>
  );
});

TripDialogs.displayName = 'TripDialogs';

export default TripDialogs;
