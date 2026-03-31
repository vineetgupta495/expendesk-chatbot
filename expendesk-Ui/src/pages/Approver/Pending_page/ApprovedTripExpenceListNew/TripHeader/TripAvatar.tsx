import { memo } from "react";
import { Avatar, Box, Stack, Typography, useTheme } from "@mui/material";
import CardTravelIcon from "@mui/icons-material/CardTravel";

interface TripAvatarProps {
  tripDto: any;
  // expanded: boolean;
  expanded?: boolean;
 
}

const TripAvatar = memo<TripAvatarProps>(({ tripDto, expanded }) => {
  const theme = useTheme();

  return (
    <Stack direction="row" alignItems="center" spacing={2}>
      <Avatar
        sx={{
          bgcolor: "primary.main",
          width: 44,
          height: 44,
          boxShadow: theme.shadows[3],
          transition: "transform 0.2s ease",
          "&:hover": {
            transform: "scale(1.05)",
          },
        }}
      >
        <CardTravelIcon fontSize="small" />
      </Avatar>
      <Box>
        <Typography
          variant="subtitle1"
          fontWeight={600}
          sx={{
            color: expanded ? "primary.main" : "text.primary",
            transition: "color 0.2s ease",
          }}
        >
          {tripDto.trip_name}
        </Typography>
      </Box>
    </Stack>
  );
});

TripAvatar.displayName = 'TripAvatar';

export default TripAvatar;
