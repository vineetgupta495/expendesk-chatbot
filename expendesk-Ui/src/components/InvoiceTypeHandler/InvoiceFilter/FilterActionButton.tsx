import React  from 'react';
import {
   Box,
  useTheme,
  Tooltip,
  IconButton
} from '@mui/material';

import { Search, Clear } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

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
  const {t} = useTranslation()
  return (
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-start' }}>
      <Tooltip title={t("common.Search")}>
        <IconButton
          color="primary"
          onClick={onSearch}
          sx={{
            bgcolor: theme.palette.grey[300],

            '&:hover': { bgcolor: theme.palette.grey[400], transform: 'translateY(-2px)', }
          }}
        >
          <Search />
        </IconButton>
      </Tooltip>
      <Tooltip title={t("common.ClearFilters")}>
        <IconButton
          color="secondary"
          onClick={onClear}
          sx={{
            bgcolor: theme.palette.grey[300],

            '&:hover': { bgcolor: theme.palette.grey[400], transform: 'translateY(-2px)', }

          }}
        >
          <Clear />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default FilterActionButtons;