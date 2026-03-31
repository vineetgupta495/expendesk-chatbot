import React from 'react';
import { Box } from '@mui/material';

interface BadgeLabelProps {
  label: string;
  color?: string; 
}

const BadgeLabel: React.FC<BadgeLabelProps> = ({ label, color = '#1976d2' }) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: color,
        color: '#fff',
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '0.75rem',
        fontWeight: 500,
        zIndex: 1,
      }}
    >
      {label}
    </Box>
  );
};

export default BadgeLabel;
