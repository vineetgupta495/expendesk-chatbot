import React from 'react';
import { Box,Tooltip, IconButton, useTheme, } from '@mui/material';
import { Search, Clear} from '@mui/icons-material';
import { useTranslation } from "react-i18next";

interface FilterActionButtonsProps {
  onSearch: () => void;
  onClear: () => void;
  buttonText?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'text' | 'outlined' | 'contained';
}

const FilterActionButtons: React.FC<FilterActionButtonsProps> = ({
  onSearch,
  onClear,
}) => {
  const theme = useTheme();
  const {t} =useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
      <Tooltip title={t("Approver.ApproverCatDayWiseExpenseReport.search")}>
        <IconButton
          color="primary"
          onClick={onSearch}
          sx={{
            bgcolor: theme.palette.grey[300],
            //color: 'white',
            
            '&:hover': { bgcolor: theme.palette.grey[400], transform: 'translateY(-2px)', }
          }}
        >
          <Search />
        </IconButton>
      </Tooltip>
      <Tooltip title={t("Approver.ApproverCatDayWiseExpenseReport.clearFilters")}>
        <IconButton
          color="secondary"
          onClick={onClear}
          sx={{
            bgcolor: theme.palette.grey[300],
            
            '&:hover': { bgcolor: theme.palette.grey[400] , transform: 'translateY(-2px)',}
            
          }}
        >
          <Clear />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default FilterActionButtons;