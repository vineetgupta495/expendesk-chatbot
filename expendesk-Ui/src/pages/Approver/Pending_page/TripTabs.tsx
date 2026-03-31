import React from "react";
import { Tabs, Tab, Box, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
interface TripTabsProps {
  activeTab: number;
  handleTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  filteredTrips: any[][];
}

const TripTabs: React.FC<TripTabsProps> = ({
  activeTab,
  handleTabChange,
  filteredTrips,
}) => {
  const { t } = useTranslation()
  return (
    <Box sx={{ borderBottom: 1, borderColor: "divider", mt: -1 }}>
    <Tabs
  value={activeTab}
  onChange={handleTabChange}
  aria-label="trip tabs"
  TabIndicatorProps={{
    sx: {
      height: 4,
      borderRadius: 2,
      backgroundColor: "secondary.main",
      transition: "all 0.3s ease",
    },
  }}
  sx={{
    minHeight: 0,
    ".MuiTabs-flexContainer": {
      gap: 2,
    },
    ".MuiTab-root": {
      textTransform: "none",
      fontWeight: 500,
      fontSize: 14,
      px: 2,
      py: 1.2,
      borderRadius: 2,
      minHeight: 0,
      color: "text.secondary",
      gap: 1, // spacing between icon and text

      "&:hover": {
        backgroundColor: "#f5f5f5",
        color: "secondary.main",
      },
      "&.Mui-selected": {
        color: "secondary.main",
        fontWeight: 600,
      },
    },
    ".MuiSvgIcon-root": {
      color: "inherit", // icon follows text color
      fontSize: 18,
    },
  }}
>
  <Tooltip title={t("Approver.Dtooltip")} arrow>
    <Tab
      icon={<PersonOutlineIcon />}
      iconPosition="start"
      label={`${t("Approver.Direct")} (${filteredTrips[0].length})`}
      disableRipple
      disabled={filteredTrips[0].length === 0}
    />
  </Tooltip>

  <Tooltip title={t("Approver.Idtooltip")} arrow>
    <Tab
      icon={<GroupOutlinedIcon />}
      iconPosition="start"
      label={`${t("Approver.Indirect")} (${filteredTrips[1].length})`}
      disableRipple
      disabled={filteredTrips[1].length === 0}
    />
  </Tooltip>
</Tabs>
    </Box>
  );
};

export default TripTabs;
