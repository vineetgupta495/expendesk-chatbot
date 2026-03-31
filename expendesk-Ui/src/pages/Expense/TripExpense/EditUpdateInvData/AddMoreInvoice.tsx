// src/components/AddInvoiceFab/AddInvoiceFab.tsx
import React from 'react';
import { Tooltip, Fab } from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';

interface AddInvoiceFabProps {
  onClick: () => void;
  title?: string;
  bottom?: number;
  right?: number;
}

const AddInvoiceFab: React.FC<AddInvoiceFabProps> = ({
  onClick,
  title = 'Add Invoice Expenses',
  bottom = 70,
  right = 20,
}) => {
  return (
    <Tooltip title={title} placement="top">
      <Fab
        onClick={onClick}
        color="secondary"
        aria-label="manual entry"
        sx={{
          position: 'fixed',
          bottom,
          right,
          fontSize: '2rem',
        }}
      >
        <AddBoxIcon sx={{ fontSize: '2rem' }} />
      </Fab>
    </Tooltip>
  );
};

export default AddInvoiceFab;
