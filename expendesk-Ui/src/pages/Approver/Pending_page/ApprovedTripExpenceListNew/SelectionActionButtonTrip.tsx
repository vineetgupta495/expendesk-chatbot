import React from 'react';
import { Box, Stack, Button } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useTranslation } from "react-i18next";
interface SelectionActionButtonNonTripProps {
  onApprove: () => void;
  onReject: () => void;
  mergedItem?: any; 
}

const SelectionActionButtonTrip: React.FC<SelectionActionButtonNonTripProps> = ({ onApprove, onReject }) => {
  const { t } = useTranslation();
  return (
    <Box
      mt={2}
      p={1}
      display="flex"
      justifyContent="flex-end"
      alignItems="center"
      sx={{
        backgroundColor: 'grey.100',
        borderRadius: 2,
        boxShadow: 2,
        border: '1px solid',
        borderColor: 'grey.300',
      }}
    >
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="success"
          onClick={onApprove}
          startIcon={<CheckCircleOutlineIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            px: 3,
            '&:hover': { boxShadow: 4 },
          }}
        >
          {/* Approve */}
          {t("approverActionButtons.approve")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onReject}
          startIcon={<CancelOutlinedIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            px: 3,
            '&:hover': { boxShadow: 4 },
          }}
        >
          {/* Reject */}
          {t("approverActionButtons.reject")}
        </Button>
      </Stack>
    </Box>
  );
};

export default SelectionActionButtonTrip;
