import React from "react";
import { Tabs, Tab, Box, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import HotelOutlinedIcon from "@mui/icons-material/HotelOutlined";
interface NonTripTabsProps {
  activeTab: number;
  activeSubTab: number;
  handleTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  handleSubTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  mainTabCounts: number[];
  subTabCounts: {
    generalCount: number;
    hotelCount: number;
  };
}

const NonTripTabs: React.FC<NonTripTabsProps> = ({
  activeTab,
  activeSubTab,
  handleTabChange,
  handleSubTabChange,
  mainTabCounts,
  subTabCounts,
}) => {
  const { t } = useTranslation();
  console.log("mainTabCounts", mainTabCounts, subTabCounts);
  return (
    <Box>
      {/* Main Tabs - Direct/Indirect */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mt: -1 }}>


        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="non trip tabs"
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
              gap: 1,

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
              color: "inherit",
              fontSize: 18,
            },
          }}
        >
          <Tooltip title={t("Approver.Dtooltip")} arrow>
            <Tab
              icon={<PersonOutlineIcon />}
              iconPosition="start"
              label={`${t("Approver.Direct")} (${mainTabCounts[0] || 0})`}
              disableRipple
              disabled={mainTabCounts[0] === 0}
            />
          </Tooltip>

          <Tooltip title={t("Approver.Idtooltip")} arrow>
            <Tab
              icon={<GroupOutlinedIcon />}
              iconPosition="start"
              label={`${t("Approver.Indirect")} (${mainTabCounts[1] || 0})`}
              disableRipple
              disabled={mainTabCounts[1] === 0}
            />
          </Tooltip>
        </Tabs>
      </Box>

      {/* Sub Tabs - General/Hotel */}
      {(mainTabCounts[activeTab] || 0) > 0 && (
        <Box sx={{ borderBottom: 1, borderColor: "divider", mt: 1.5 }}>
          <Tabs
            value={activeSubTab}
            onChange={handleSubTabChange}
            aria-label="sub tabs"
            TabIndicatorProps={{
              sx: {
                height: 3,
                borderRadius: 1.5,
                backgroundColor: "secondary.main",
                transition: "all 0.3s ease",
              },
            }}
            sx={{
              minHeight: 0,
              ".MuiTabs-flexContainer": {
                gap: 1.5,
                pl: 2,
              },
              ".MuiTab-root": {
                textTransform: "none",
                fontWeight: 500,
                fontSize: 13,
                px: 1.5,
                py: 0.8,
                borderRadius: 1.5,
                minHeight: 0,
                minWidth: 90,
                color: 'primary.main',
                gap: 1,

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
                color: "inherit",
                fontSize: 16,
              },
            }}
          >
            <Tab
              icon={<ReceiptLongOutlinedIcon />}
              iconPosition="start"
              label={`General (${subTabCounts.generalCount})`}
              disableRipple
              disabled={subTabCounts.generalCount === 0}
            />

            <Tab
              icon={<HotelOutlinedIcon />}
              iconPosition="start"
              label={`Hotel (${subTabCounts.hotelCount})`}
              disableRipple
              disabled={subTabCounts.hotelCount === 0}
            />
          </Tabs>
        </Box>
      )}
    </Box>
  );
};

export default NonTripTabs;