import { memo, useMemo } from "react";
import { Chip, Tooltip } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";

interface TripChipsProps {
  tripDto: any;
  onOpenDelegationDialog: () => void;
}

const TripChips = memo<TripChipsProps>(({ tripDto, onOpenDelegationDialog }) => {
  const isDelegated = Boolean(tripDto?.delegated_by);
  const delegatedBy = tripDto?.delegated_by;

  const stepSequenceChip = useMemo(() => {
    if (tripDto?.step_sequence_id === 1) return null;
    
    return (
        <Chip
          label={`Level ${tripDto.step_sequence_id}`}
          size="small"
          sx={{
            mt: 1.5,
            bgcolor:
              tripDto.step_sequence_id === 2
                ? "secondary.dark"
                : tripDto.step_sequence_id === 3
                  ? "secondary.main"
                  : "secondary.main",
            color: "white",
            fontWeight: 600,
            fontSize: { xs: "0.65rem", sm: "0.75rem" },
          }}
        />
    );
  }, [tripDto?.step_sequence_id]);

  const delegationChip = useMemo(() => {
    if (!isDelegated) return null;

    return (
      <Tooltip
        title={`Delegated by: ${delegatedBy}`}
        arrow
        placement="top"
      >
        <Chip
          icon={<PersonIcon fontSize="small" />}
          label="Delegated"
          size="small"
          variant="outlined"
          onClick={onOpenDelegationDialog}
          sx={(theme) => ({
            bgcolor: theme.palette.primary.main,
            color: "white",
            borderColor: theme.palette.primary.dark,
            fontWeight: 600,
            fontSize: "0.75rem",
            height: "24px",
            cursor: "pointer",
            "& .MuiChip-icon": {
              color: "white",
            },
            "&:hover, &:focus, &:active, &.Mui-focusVisible": {
              bgcolor: `${theme.palette.primary.main} !important`,
              color: "white !important",
              borderColor: `${theme.palette.primary.dark} !important`,
              boxShadow: "none !important",
              "& .MuiChip-label": {
                color: "white !important",
              },
              "& .MuiChip-icon": {
                color: "white !important",
              },
            },
          })}
        />
      </Tooltip>
    );
  }, [isDelegated, delegatedBy, onOpenDelegationDialog]);

  return (
    <>
      {stepSequenceChip}
      {delegationChip}
    </>
  );
});

TripChips.displayName = 'TripChips';

export default TripChips;
