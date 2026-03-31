import { memo } from "react";
import {
    Paper,
    Box,
    useTheme,
    Grid,
} from "@mui/material";
import TripAvatar from "./TripAvatar";
import PerDMInfoGrid from "./PerDMInfoGrid";
import PerDMActionButton from "./PerDMActionButton";

type PerDMHeaderProps = {
    perdmDto: any;
    isFinalized: any
    onApprove: () => void;
    onReject: () => void;
    fetchTrips?: () => void;
};

const PerDMHeader = memo<PerDMHeaderProps>(
    ({ perdmDto,fetchTrips }) => {
        const theme = useTheme();

        return (
            <Paper
                sx={{
                    borderRadius: 3,
                    px: 0.8,
                    py: 0.8,
                    mb: 0.5,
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
                        transition: "all 0.2s ease",
                    },

                    "&:hover": {
                        transform: "translateY(-1px)",
                        boxShadow: theme.shadows[6],
                    },
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                        minHeight: "48px",
                    }}
                >
                    <Grid container spacing={3} alignItems="center" sx={{ minHeight: "50px" }}>

                        <Grid item xs={12} sm={3} md={2}>
                            <TripAvatar tripDto={perdmDto} />
                        </Grid>

                        <Grid item xs={12} sm={9} md={10}>
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between", 
                                    width: "100%",
                                }}
                            >

                                <PerDMInfoGrid tripDto={perdmDto} />

    
                                <Box sx={{ flexShrink: 0 }}>
                                    <PerDMActionButton 
                                    tripDto={perdmDto}
                                    fetchTrips={fetchTrips}
                                    />
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>
        );

    }
);

PerDMHeader.displayName = "PerDMHeader";
export default PerDMHeader;