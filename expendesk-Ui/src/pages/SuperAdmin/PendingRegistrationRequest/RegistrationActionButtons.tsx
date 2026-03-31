import React from "react";
import { Box, IconButton, Tooltip } from "@mui/material";
import {
  CheckCircle,
  Cancel,
  Visibility,
  Edit,
  StopCircle,
  PauseCircleOutline,
  ReplayCircleFilled,
  Extension
} from "@mui/icons-material";
import { PendingRegistration } from "../../../intefaces/PendingRegistration";
import UpdateIcon from "@mui/icons-material/Update";

interface RegistrationActionButtonsProps {
  row: PendingRegistration;
  tabValue: number;
  trialStatus: string;
  onView: (row: PendingRegistration) => void;
  onApprove: (row: PendingRegistration) => void;
  onReject: (row: PendingRegistration) => void;
  onEdit: (row: PendingRegistration) => void;
  onStop: (row: PendingRegistration) => void;
  onSuspend: (row: PendingRegistration) => void;
}

const RegistrationActionButtons: React.FC<RegistrationActionButtonsProps> = ({
  row,
  tabValue,
  trialStatus,
  onView,
  onApprove,
  onReject,
  onEdit,
  onStop,
  onSuspend
}) => {

  const isTrialTab = tabValue === 1;

  const isApprovedTrial = isTrialTab && trialStatus === "A";
  const isSuspendedTrial = isTrialTab && trialStatus === "S";
  const isExpiredTrial = isTrialTab && trialStatus === "E";

  let actionButtons = null;

  // APPROVED TRIAL
  if (isApprovedTrial) {
    actionButtons = (
      <>
        <Tooltip title="Edit Trial">
          <IconButton color="secondary" onClick={() => onEdit(row)}>
            <Edit />
          </IconButton>
        </Tooltip>

        <Tooltip title="Stop Trial">
          <IconButton color="error" onClick={() => onStop(row)}>
            <StopCircle />
          </IconButton>
        </Tooltip>

        <Tooltip title="Suspend Trial">
          <IconButton color="warning" onClick={() => onSuspend(row)}>
            <PauseCircleOutline />
          </IconButton>
        </Tooltip>
      </>
    );
  }

  // SUSPENDED TRIAL → REVOKE SUSPENSION
  else if (isSuspendedTrial) {
    actionButtons = (
      <>
        <Tooltip title="Revoke Suspension">
          <IconButton color="success" onClick={() => onSuspend(row)}>
            <ReplayCircleFilled />
          </IconButton>
        </Tooltip>
      </>
    );
  }

  // PENDING TRIAL / REGISTRATION
  else if (!isExpiredTrial) {
    actionButtons = (
      <>
        <Tooltip title="Approve">
          <IconButton color="success" onClick={() => onApprove(row)}>
            <CheckCircle />
          </IconButton>
        </Tooltip>

        <Tooltip title="Reject">
          <IconButton color="error" onClick={() => onReject(row)}>
            <Cancel />
          </IconButton>
        </Tooltip>
      </>
    );
  }
  else if (isExpiredTrial) {
    actionButtons = (
      <>
        {/* <Tooltip title="Extend Trial">
          <IconButton color="primary" onClick={() => onEdit(row)}>
            <Extension />
          </IconButton>
        </Tooltip> */}
        <Tooltip title="Extend Trial">
          <IconButton color="primary" onClick={() => onEdit(row)}>
            <UpdateIcon />
          </IconButton>
        </Tooltip>
      </>
    );
  }

  return (
    <Box sx={{ display: "flex", gap: 1 }}>
      <Tooltip title="View">
        <IconButton color="primary" onClick={() => onView(row)}>
          <Visibility />
        </IconButton>
      </Tooltip>

      {actionButtons}
    </Box>
  );
};

export default RegistrationActionButtons;