
import { useState } from 'react';
import {
  Box,
  Stack,
  Paper,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import VoucherDraftExpenseList from './VoucherDraftExpenseList';
import SubmittedVoucherExpenseList from './SubmittedVoucherExpenseList';
import CustomizedSteppers from '../../../../../components/TripStepper/CustomizedSteppers';
import { useTranslation } from 'react-i18next';
import { getVoucherStatusOptions } from '../../../../../config';

interface NonTripExpenseListProps {
    voucherStatus: string;
    from_dashboard?: string;
    setVoucherStatus?: (status: string) => void;
}
const NonTripExpenseList : React.FC<NonTripExpenseListProps> = ({ voucherStatus, from_dashboard,setVoucherStatus}) => {
  const [currentStep, setCurrentStep] = useState<number>(2);
  //const [voucherStatus, setVoucherStatus] = useState('needs_review');
const {t} = useTranslation();
  console.log("voucherStatus:", voucherStatus);
  console.log("from_dashboard:", from_dashboard);

  if (from_dashboard === 'Y') {
    // If from_dashboard is 'Y', we can set the initial voucherStatus based on props
    if (voucherStatus == 'D') {
      setVoucherStatus && setVoucherStatus("needs_review");
    } 
    if (voucherStatus == 'S') {
      setVoucherStatus && setVoucherStatus("submitted");
    }
  }

  const handleStatusChange = (
    event: React.MouseEvent<HTMLElement>,
    newStatus: string
  ) => {
    if (newStatus !== null) {
      setVoucherStatus && setVoucherStatus(newStatus);
    }
  };

  const renderComponentByStatus = (status: string) => {
    switch (status) {
      case 'needs_review':
        return <VoucherDraftExpenseList />;
      case 'submitted':
        return <SubmittedVoucherExpenseList />;
      // case 'approved':
      //   return <ApprovedExpenseList />;
      // case 'rejected':
      //   return <RejectedExpenseList />;
      // case 'sent_back':
      //   return <NeedsCorrectionExpenseList />;

    }
  };
  const voucherStatusOptions = getVoucherStatusOptions(t);
  return (
    <Box>
      {/* <Stack sx={{ width: '100%', padding: '15px' }} spacing={4}>
        <CustomizedSteppers CurrStep={currentStep} />
      </Stack> */}

      <Paper sx={{ p: 3, mt:2 }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ flexWrap: 'wrap', mb: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
           { t("expenseSubmission.FilterbyVoucherStatus")}:
          </Typography>

          <ToggleButtonGroup
            value={voucherStatus}
            exclusive
            onChange={handleStatusChange}
            aria-label="voucher status"
            sx={{
              mb: 2,
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            {voucherStatusOptions.map((option) => (
              <ToggleButton
                key={option.value}
                value={option.value}
                sx={{
                  borderRadius: '20px',
                  textTransform: 'none',
                  paddingX: 2,
                  paddingY: 0.5,
                  fontWeight: 'bold',
                  borderColor: 'primary.main',
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: '#fff',
                  },
                  '&.Mui-selected:hover': {
                    backgroundColor: 'primary.customShades.800', 
                  },
                  '&:hover': {
                    backgroundColor: 'primary.customShades.800',
                    color: '#fff', 
                  },
                }}
              >
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <Box sx={{ mt: 2 }}>
          {renderComponentByStatus(voucherStatus)}
        </Box>
      </Paper>
    </Box>
  );
};

export default NonTripExpenseList;
