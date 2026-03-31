import React, { useState, useEffect } from 'react';
import {
  Button,
  Grid,
  Paper,
  Box,
  Typography,
  Fade,
  useTheme
} from '@mui/material';
import {
  Clear as ClearIcon,
  FilterAlt as FilterIcon,
  CalendarToday as CalendarIcon,
  Category as CategoryIcon,
  LocalBar as LiquorIcon
} from '@mui/icons-material';
import CustomDatePicker from '../InputFields/InputDateField';
import CustomDropdown from '../InputFields/SelectDropDownField';
import { InvoiceFIlter } from '../../intefaces/InvoiceDateCategoryFilterInterface';


interface InvoiceFilterComponentProps {
  isVisible: boolean;
  onClearFilter: () => void;
  onSearch?: (filterCriteria: InvoiceFIlter) => void;
  buttonText?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'text' | 'outlined' | 'contained';
  filterCriteria?: { criteria: InvoiceFIlter };
}

const InvoiceFilterComponent: React.FC<InvoiceFilterComponentProps> = ({
  isVisible,
  onClearFilter,
  buttonText = 'CLEAR',
  size = 'medium',
  variant = 'outlined',
  filterCriteria
}) => {
  const theme = useTheme();

  // Local state to track current filter values
  const [currentFilters, setCurrentFilters] = useState<InvoiceFIlter>({
    consolidation_date: '',
    category: '',
    is_liquor: false
  });

  // Initialize local state with props when component mounts or props change
  useEffect(() => {
    if (filterCriteria?.criteria) {
      setCurrentFilters(filterCriteria.criteria);
    }
  }, [filterCriteria]);

  if (!isVisible) return null;

  // Convert "dd-MM-yyyy" to Date object
  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split('-');
    if (!day || !month || !year) return null;
    return new Date(+year, +month - 1, +day);
  };

  // Convert Date object to "dd-MM-yyyy" string
  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();
    return `${day}-${month}-${year}`;
  };

  // Handle date change
  const handleDateChange = (date: Date | null) => {
    const formattedDate = formatDate(date);
    setCurrentFilters(prev => ({
      ...prev,
      consolidation_date: formattedDate
    }));
  };

  // Handle category change
  const handleCategoryChange = (event: any) => {
    const value = typeof event === 'string' ? event : event.target.value;
    setCurrentFilters(prev => ({
      ...prev,
      category: value
    }));
  };

  // Handle liquor change
  const handleLiquorChange = (event: any) => {
    const value = typeof event === 'string' ? event : event.target.value;
    const isLiquor = value === 'Yes';
    setCurrentFilters(prev => ({
      ...prev,
      is_liquor: isLiquor
    }));
  };

  // Handle search button click
  const handleSearch = () => {
    console.log('Current Filter Criteria:', currentFilters);
  };

  // Handle clear filter
  const handleClearFilter = () => {
    const clearedFilters: InvoiceFIlter = {
      consolidation_date: '',
      category: '',
      is_liquor: false
    };
    setCurrentFilters(clearedFilters);
    onClearFilter();
  };



  return (
    <Fade in={isVisible} timeout={300}>
      <Paper
        elevation={2}
        sx={{
          p: 1,
          mb: 1,
          borderRadius: 2,
          background: `linear-gradient(135deg, ${theme.palette.primary.light} 20%, ${theme.palette.primary.main} 100%)`,
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.primary.main} 100%)`,
          }
        }}
      >
        <Grid container spacing={3} alignItems="end">
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ position: 'relative' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CalendarIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: theme.palette.primary.dark,
                    fontWeight: 600,
                    fontSize: '0.875rem'
                  }}
                >
                  Consolidation Date
                </Typography>
              </Box>
              <CustomDatePicker
                label=""
                value={parseDate(currentFilters.consolidation_date)}
                onChange={handleDateChange}
                format="dd-MM-yyyy"
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ position: 'relative' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CategoryIcon sx={{ color: theme.palette.primary.dark, fontSize: 18 }} />
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: theme.palette.primary.dark,
                    fontWeight: 600,
                    fontSize: '0.875rem'
                  }}
                >
                  Category
                </Typography>
              </Box>
              <CustomDropdown
                label=""
                name="category"
                value={currentFilters.category || ''}
                onChange={handleCategoryChange}
                options={[
                  { label: 'Food', value: 'Food' },
                  { label: 'Travel', value: 'Travel' },
                  { label: 'Lodging', value: 'Lodging' },
                ]}
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ position: 'relative' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <LiquorIcon sx={{ fontSize: 18 }} color="error" />
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: "error.main",
                    fontWeight: 600,
                    fontSize: '0.875rem'
                  }}
                >
                  Liquor
                </Typography>
              </Box>
              <CustomDropdown
                label=""
                name="is_liquor"
                value={currentFilters.is_liquor ? 'Yes' : 'No'}
                onChange={handleLiquorChange}
                options={[
                  { label: 'Yes', value: 'Yes' },
                  { label: 'No', value: 'No' }
                ]}
              />
            </Box>
          </Grid>


          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                size={size}
                variant={variant}
                onClick={handleSearch}
                startIcon={<FilterIcon />}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  letterSpacing: '0.5px',
                  border: '2px solid #e2e8f0',
                  color: '#4a5568',
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: '#cbf5b5',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(94, 224, 34, 0.3)'
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  }
                }}
              >
                Search
              </Button>
              <Button
                size={size}
                variant={variant}
                onClick={handleClearFilter}
                startIcon={<ClearIcon />}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  letterSpacing: '0.5px',
                  border: '2px solid #e2e8f0',
                  color: '#4a5568',
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    borderColor: '#fc8181',
                    backgroundColor: '#fed7d7',
                    color: '#c53030',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(252, 129, 129, 0.3)'
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  }
                }}
              >
                {buttonText}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Fade>
  );
};

export default InvoiceFilterComponent;