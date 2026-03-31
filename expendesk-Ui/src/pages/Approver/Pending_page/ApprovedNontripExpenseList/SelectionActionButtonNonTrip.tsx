import React from 'react';
import { Box, Stack, Button } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useTranslation } from 'react-i18next';

interface RowData {
  voucher_id: number;
  action_type: string;
  [key: string]: any;
}

interface SelectionActionButtonNonTripProps {
  onApprove: () => void;
  onReject: () => void;
  selectedIds: number[];
  filteredRows: RowData[];
}

const SelectionActionButtonNonTrip: React.FC<SelectionActionButtonNonTripProps> = ({
  onApprove,
  onReject,
  selectedIds,
  filteredRows,
}) => {
  const {t} =useTranslation()
  const isAnyActionTypeQ = selectedIds.some(id => {
    const matchedRow = filteredRows.find(row => row.voucher_id === id);
    return matchedRow?.action_type !== 'S';
  });

  return (
    <Box
      mt={1}
      p={0.5}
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
          size="small"
          startIcon={<CheckCircleOutlineIcon />}
          disabled={isAnyActionTypeQ}
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            height: '28px',
            '&:hover': { boxShadow: 4 },
          }}
        >
          {t("common.button.Approve")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onReject}
          startIcon={<CancelOutlinedIcon />}
          disabled={isAnyActionTypeQ}
           sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            height: '28px', 
            '&:hover': { boxShadow: 4 },
          }}
        >
          {t("common.button.Reject")}
        </Button>
      </Stack>
    </Box>
  );
};

export default SelectionActionButtonNonTrip;
