import React from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { Flight as PlaneIcon, LocationOn as MapPinIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

const ExpenseTabs = ({ tab, setTab }: { tab: number; setTab: (index: number) => void }) => {
    const theme = useTheme();
    const {t}=useTranslation()
    return (
        <Tabs
            value={tab}
            onChange={(_, newVal) => setTab(newVal)}
            variant="scrollable"
            scrollButtons="auto"
            TabIndicatorProps={{ style: { display: 'none' } }}
            sx={{
                backgroundColor: '#e3f2fd',
                borderRadius: '30px',
                padding: '3px',
                minHeight: '32px',
                '& .MuiTabs-flexContainer': {
                    gap: '3px',
                },
                '& .MuiTab-root': {
                    minHeight: '40px',
                    minWidth: 110,
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    textTransform: 'none',
                    borderRadius: '20px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    color: theme.palette.text.secondary,
                },
                '& .Mui-selected': {
                    backgroundColor: theme.palette.primary.main,
                    color: '#fff !important',
                },
                '& .MuiTab-root.Mui-selected:hover': {
                    backgroundColor: theme.palette.primary.dark,
                },
            }}
        >
            <Tab label= {t("common.TripExpense")} icon={<PlaneIcon />} iconPosition="start" />
            <Tab label= {t("common.NonTripExpense")} icon={<MapPinIcon />} iconPosition="start" />
        </Tabs>
    );
};

export default ExpenseTabs;
