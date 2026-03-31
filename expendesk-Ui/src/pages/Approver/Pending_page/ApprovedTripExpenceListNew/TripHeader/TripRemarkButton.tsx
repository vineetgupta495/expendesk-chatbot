import { memo } from "react";
import {IconButton, Tooltip } from "@mui/material";
import CommentIcon from "@mui/icons-material/Comment";

interface TripRemarkButtonProps {
  onOpenReasonDialog: () => void;
}

const TripRemarkButton = memo<TripRemarkButtonProps>(({ onOpenReasonDialog }) => {
  return (
      <Tooltip title="View Trip Remarks" arrow placement="top">
        <IconButton
          size="small"
          onClick={onOpenReasonDialog}
          sx={{
            color: "primary.main",
            width: 32,
            height: 32,
          }}
        >
          <CommentIcon fontSize="small" />
        </IconButton>
      </Tooltip>
  );
});

TripRemarkButton.displayName = 'TripRemarkButton';

export default TripRemarkButton;
