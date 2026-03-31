import React from 'react';
import { Paper, FormControl, FormControlLabel, Checkbox, Typography, Box } from '@mui/material';

interface ExpenseTypeCardProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}

const ExpenseTypeCard: React.FC<ExpenseTypeCardProps> = ({
  label,
  description,
  icon,
  selected,
  onClick,
}) => {
  return (
    <Paper
      elevation={3}
      onClick={onClick}
      sx={{
        p: 1,
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'all 0.3s',
        border: selected ? '2px solid #1976d2' : '2px solid transparent',
        backgroundColor: selected ? 'rgba(25, 118, 210, 0.08)' : 'white',
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <FormControl component="fieldset" sx={{ width: '100%' }}>
        <FormControlLabel
          value={label}
          control={<Checkbox checked={selected} color="primary" />}
          label={
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {icon}
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{label}</Typography>
            </Box>
          }
          sx={{ margin: 0 }}
        />
        <Typography variant="body2" sx={{ pl: 4, pt: 1, color: 'text.secondary' }}>
          {description}
        </Typography>
      </FormControl>
    </Paper>
  );
};

export default ExpenseTypeCard;
