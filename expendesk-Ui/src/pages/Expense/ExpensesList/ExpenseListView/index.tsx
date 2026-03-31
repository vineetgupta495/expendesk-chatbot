import React, { useState, useEffect } from 'react';
import {
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  Box,
  Paper,
  Stack,
  Button,
} from '@mui/material';
import { FlightTakeoff, Home } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import CustomizedSteppers from '../../../../components/TripStepper/CustomizedSteppers';
import { tripStatusOptions } from '../../../../config';
import CustomDropdown from '../../../../components/InputFields/SelectDropDownField';
import TripExpenseList from './TripExpenseList';
import NonTripExpenseList from './NonTripExpenseList';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ExpenseList = () => {
  const [selectedTrip, setSelectedTrip] = useState<'trip' | 'non-trip'>('trip');
  const [currentStep, setCurrentStep] = useState<number>(2);
  const [tripStatus, setTripStatus] = useState<string>('all');
  const [voucherStatus, setVoucherStatus] = useState('needs_review');
  const theme = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const location = useLocation();
  const state = location.state || {};

  console.log("Location state:", state);

  const isStateEmpty = Object.keys(state).length === 0;
  // console.log("Is state empty:", isStateEmpty);
  // console.log("State from_dashboard:", state.from_dashboard);

  const fromDashboard =
    !isStateEmpty && state.from_dashboard === 'Y' ? 'Y' : 'N';

  //console.log("Computed fromDashboard:", fromDashboard);

  const tripId = fromDashboard === 'Y' ? state.trip_id : undefined;
  const tripName = fromDashboard === 'Y' ? state.trip_name : undefined;

  useEffect(() => {
    if (fromDashboard === 'Y') {
      if (state.trip === 'Y') {
        setSelectedTrip('trip');
        if (state.expense_status) {
          setTripStatus(state.expense_status);
        }
      }
      if (state.trip === 'N') {
        setSelectedTrip('non-trip');
        if (state.expense_status) {
          setVoucherStatus(state.expense_status);
        }
      }
    }
  }, [fromDashboard, state]);


  const handleTripChange = (filter: 'trip' | 'non-trip') => {
    setSelectedTrip(filter);
  };

  const handleBack = () => {
    navigate("/dashboard")
  }



  return (
    <Box>
      {/* <Stack sx={{ width: '100%', padding: '15px' }} spacing={4}>
        <CustomizedSteppers CurrStep={currentStep} />
      </Stack> */}

      <Paper sx={{ p: 3, mt: 2 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ flexWrap: 'wrap', mb: 2 }}
        >
          {/* Left side: Toggle buttons */}
          <Stack direction="row" spacing={2}>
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

            {/* Conditionally render dropdown next to buttons */}
            {selectedTrip === 'trip' && (
              <Box sx={{ minWidth: 200 }}>
                <CustomDropdown
                  label={t("expenseSubmission.tripdata.TripStatus")}
                  name="status"
                  value={tripStatus}
                  onChange={(e) => setTripStatus(e.target.value)}
                  options={tripStatusOptions}
                  inputPadding="10.5px"
                  validateOnTouch={true}
                />
              </Box>
            )}
          </Stack>

          {/* Right side: Back Button */}
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleBack}
          >
            {t("common.Back")}
          </Button>
        </Stack>

        {/* Conditional Rendering Based on Selection */}
        {selectedTrip === 'non-trip' ? (
          <NonTripExpenseList
            from_dashboard={fromDashboard}
            voucherStatus={voucherStatus}
            setVoucherStatus={setVoucherStatus}
          />
        ) : (
          <TripExpenseList
            tripstatus={tripStatus}
            from_dashboard={fromDashboard}
            trip_id={tripId}
            trip_name={tripName}
          />
        )}
      </Paper>
    </Box>
  );
};

export default ExpenseList;
