// components/ActionButton.tsx
import React from 'react';
import { Button, ButtonProps } from '@mui/material';

interface ActionButtonProps extends Omit<ButtonProps, 'onClick'> {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  minWidth?: string;
  maxWidth?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  icon,
  onClick,
  minWidth = '80px',
  maxWidth = '130px',
  sx,
  ...props
}) => {
  return (
    <Button
      size="small"
      startIcon={icon}
      onClick={onClick}
      sx={{
        fontSize: '0.75rem',
        minWidth,
        maxWidth,
        ...sx,
      }}
      {...props}
    >
      {label}
    </Button>
  );
};

export default ActionButton;
