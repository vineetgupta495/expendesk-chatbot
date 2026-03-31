import { useState, useEffect } from 'react';
import {
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Typography,
  useTheme,
  Box
} from '@mui/material';

import NonTripList from './ApprovedNontripExpenseList';
import { FlightTakeoff, Home } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import TripList from './ApprovedTripExpenceListNew';
import { useTranslation } from 'react-i18next';


const PendingListNewDev = () => {
  const theme = useTheme();
  const location = useLocation();
  const tripId = location.state?.trip_id;
  const typeFromState = location.state?.type;
  const { t } = useTranslation();
  const getInitialType = (): 'trip' | 'non-trip' => {
    if (typeFromState === 'non-trip') return 'non-trip';
    if (tripId) return 'trip';
    return 'trip'; 
  };

  const [type, setType] = useState<'trip' | 'non-trip'>(getInitialType());

  useEffect(() => {
    if (typeFromState === 'non-trip') {
      setType('non-trip');
    } else if (tripId) {
      setType('trip');
    }
  }, [typeFromState, tripId]);

  const handleTypeChange = (
    _: React.MouseEvent<HTMLElement>,
    newType: 'trip' | 'non-trip' | null
  ) => {
    if (newType !== null) setType(newType);
  };


  const handleDataAvailable = (isAvailable: boolean) => {
    if (!isAvailable) {
      setType('non-trip');
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        backgroundColor: '#fff',
        p: 1,
        borderRadius: 3,
        maxWidth: '100%',
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
        sx={{
          px: 2,
          backgroundColor: theme.palette.primary.light,
          borderRadius: 2,
          boxShadow: 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <FlightTakeoff color="primary" />
          <Typography variant="h6" fontWeight="bold">
            {t("Approver.PendingTitle")}
          </Typography>
        </Stack>
        <Box
          sx={{
            background: 'rgba(255,255,255,0.3)',
            borderRadius: 3,
            p: 0.5,
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.3)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)', 
          }}
        >
          <ToggleButtonGroup
            value={type}
            exclusive
            onChange={handleTypeChange}
            size="small"
            sx={{
              '& .MuiToggleButtonGroup-grouped': {
                border: 'none',
                borderRadius: 2.5,
                mx: 0.25,
                py: 0.5
              },
            }}
          >
            {(['trip', 'non-trip'] as const).map((val) => (
              <ToggleButton
                key={val}
                value={val}
                sx={{
                  textTransform: 'none',
                  px: 2.5,
                  py: 0.5,
                  fontWeight: 600,
                  color: type === val ? '#667eea' : '#333',
                  backgroundColor: type === val ? '#fff' : '#f3f4f6', 
                  minWidth: 100,
                  borderRadius: 2.5,
                  border: type === val
                    ? '1px solid #667eea'
                    : '1px solid rgba(0, 0, 0, 0.1)', 
                  transition: 'all 0.3s ease',
                  boxShadow: type === val ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                  '&:hover': {
                    backgroundColor: type === val ? '#fff' : '#e0e0e0',
                    transform: type === val ? 'translateY(-2px)' : 'none',
                  },
                  '&.Mui-selected': {
                    color: '#667eea',
                    backgroundColor: '#fff',
                    borderColor: '#667eea',
                  },
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                {val === 'trip' ? <FlightTakeoff sx={{ fontSize: 18 }} /> : <Home sx={{ fontSize: 18 }} />}
                {val === 'trip' ? t('common.trip') : t('common.nontrip')}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      </Stack>

      {type === 'trip' ? (
        <TripList tripId={tripId}
          onDataAvailability={handleDataAvailable}
        />
      ) : (
        <NonTripList />
      )}
    </Paper>
  );
};

export default PendingListNewDev;
