import { useState, memo, useCallback } from "react";
import { Paper, Grid, useTheme } from "@mui/material";
import TripAvatar from "./TripAvatar";
import TripInfoGrid from "./TripInfoGrid";
import TripActions from "./TripActions";
import TripDialogs from "./TripDialogs";

type TripHeaderProps = {
  exceptionReason: string;
  expanded: boolean;
  handleExpand: () => void;
  tripDto: any;
  isFinalized?: boolean;
};

const TripHeader = memo<TripHeaderProps>(({
  tripDto,
  exceptionReason,
  expanded,
  handleExpand,
}) => {
  const theme = useTheme();
  const [openReasonDialog, setOpenReasonDialog] = useState(false);
  const [openDelegationDialog, setOpenDelegationDialog] = useState(false);

  // Memoize dialog handlers
  const handleOpenReasonDialog = useCallback(() => setOpenReasonDialog(true), []);
  const handleCloseReasonDialog = useCallback(() => setOpenReasonDialog(false), []);
  const handleOpenDelegationDialog = useCallback(() => setOpenDelegationDialog(true), []);
  const handleCloseDelegationDialog = useCallback(() => setOpenDelegationDialog(false), []);

  return (
    <Paper
      elevation={expanded ? 8 : 2}
      sx={{
        borderRadius: 3,
        px:0.8,
        py: 0.8,
        mb: 0.5,
        background: expanded
        ? '#b2d6d3'
        : '#ffffff',

      border: expanded
          ? `2px solid ${theme.palette.primary.main}30`
          : `1px solid ${theme.palette.grey[300]}`,

        transition: "all 0.2s ease",
        position: "relative",
        overflow: "hidden",

        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: expanded
              ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
              : `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.grey[50]})`,
          transition: "all 0.2s ease",
        },

        "&:hover": {
          transform: "translateY(-1px)",
          boxShadow: theme.shadows[6],
        },
      }}
    >

      <Grid container spacing={3} alignItems="center" sx={{ minHeight: "50px" }}>
        <Grid item xs={12} sm={3} md={2}>
          <TripAvatar tripDto={tripDto} expanded={expanded} />
        </Grid>

        <Grid item xs={12} sm={8} md={8}>
          <TripInfoGrid
            tripDto={tripDto}
            onOpenReasonDialog={handleOpenReasonDialog}
            onOpenDelegationDialog={handleOpenDelegationDialog}
          />
        </Grid>

        <Grid item xs={12} sm={1} md={2}>
          <TripActions
            expanded={expanded}
            handleExpand={handleExpand}
          />
        </Grid>
      </Grid>

      <TripDialogs
        openReasonDialog={openReasonDialog}
        openDelegationDialog={openDelegationDialog}
        onCloseReasonDialog={handleCloseReasonDialog}
        onCloseDelegationDialog={handleCloseDelegationDialog}
        exceptionReason={exceptionReason}
        tripDto={tripDto}
      />
    </Paper>
  );
});

TripHeader.displayName = 'TripHeader';

export default TripHeader;
