import { memo } from "react";
import { IconButton, Stack, Tooltip } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";

interface TripActionsProps {
  expanded: boolean;
  handleExpand: () => void;
}

const TripActions = memo<TripActionsProps>(({ expanded, handleExpand }) => {
  const {t} =useTranslation()
  return (
    <Stack
      direction="row"
      justifyContent="flex-end"
      alignItems="center"
      spacing={1.5}
    >
      <Tooltip
        title={expanded ? t("Approver.HideDetails") : t("Approver.ViewDetails")}
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              backgroundColor: "#1e1e2f",
              color: "#fff",
              fontSize: 12,
              fontWeight: 500,
              borderRadius: 1,
              boxShadow: 3,
              px: 1.5,
              py: 0.5,
            },
          },
          arrow: {
            sx: {
              color: "#1e1e2f",
            },
          },
        }}
      >
        <IconButton
          onClick={handleExpand}
          sx={{
            transition: "all 0.2s ease",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
            bgcolor: expanded ? "primary.light" : "grey.200",
            color: expanded ? "primary.main" : "text.secondary",
            width: 40,
            height: 40,
            "&:hover": {
              bgcolor: expanded ? "primary.main" : "grey.300",
              color: expanded ? "white" : "text.primary",
              transform: expanded
                ? "rotate(180deg) scale(1.05)"
                : "rotate(0deg) scale(1.05)",
            },
          }}
        >
          <ExpandMoreIcon />
        </IconButton>
      </Tooltip>
    </Stack>
  );
});

TripActions.displayName = 'TripActions';

export default TripActions;
