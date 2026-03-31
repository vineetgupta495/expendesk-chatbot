import React from 'react';
import { Tooltip } from '@mui/material';

interface CustomTooltipProps {
  title: React.ReactNode; 
  children: React.ReactElement;
  placement?: 'bottom' | 'top' | 'left' | 'right';
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ title, children, placement = 'top' }) => {
  return (
    <Tooltip title={title} placement={placement} arrow>
      {children}
    </Tooltip>
  );
};

export default CustomTooltip;
