import {
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  Box,
} from '@mui/material';
import { useState, useEffect } from 'react';
import { FlightTakeoff, Home } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface TripNonTripToogleProps {
  onTripStatusChange?: (value: 'trip' | 'non-trip') => void;
  initialValue?: 'trip' | 'non-trip'; 
}

const TripNonTripToogle: React.FC<TripNonTripToogleProps> = ({
  onTripStatusChange,
  initialValue = 'trip' 
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [selectedTrip, setSelectedTrip] = useState<'trip' | 'non-trip'>(initialValue);

  useEffect(() => {
    setSelectedTrip(initialValue);
  }, [initialValue]);

  const handleTripChange = (filter: 'trip' | 'non-trip') => {
    setSelectedTrip(filter);
    if (onTripStatusChange) {
      onTripStatusChange(filter);
    }
  };

  return (
    <Box>
      <ToggleButtonGroup
        value={selectedTrip}
        exclusive
        onChange={(_, value) => value && handleTripChange(value)}
        sx={{
          backgroundColor: theme.palette.grey[100],
          borderRadius: 2,
          p: 0.5,
          '& .MuiToggleButton-root': {
            border: 'none',
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 2,
            py: 1,
            transition: '0.3s',
            '&.Mui-selected': {
              color: theme.palette.common.white,
              backgroundColor: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.dark,
              },
            },
            '&:hover': {
              backgroundColor: theme.palette.grey[200],
            },
          },
        }}
      >
        <ToggleButton value="trip">
          <FlightTakeoff sx={{ mr: 1 }} />
          {t("common.trip")}
        </ToggleButton>
        <ToggleButton value="non-trip">
          <Home sx={{ mr: 1 }} />
          {t("common.nontrip")}
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
};

export default TripNonTripToogle;
