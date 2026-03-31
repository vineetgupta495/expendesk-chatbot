import React from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { Add as AddIcon, Assignment as AssignmentIcon } from '@mui/icons-material';

interface EmptyDelegationStateProps {
  onAddDelegation: () => void;
}

const EmptyDelegationState: React.FC<EmptyDelegationStateProps> = ({ onAddDelegation }) => {
  return (
    <Paper
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        minHeight: 300,
        backgroundColor: 'grey.50',
        border: '2px dashed',
        borderColor: 'grey.300',
      }}
    >
      <AssignmentIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
      <Typography variant="h6" color="text.secondary" gutterBottom>
        No Delegation Available
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
        You haven't created any delegations yet. Start by adding your first delegation.
      </Typography>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={onAddDelegation}
        size="large"
      >
        Add Delegation
      </Button>
    </Paper>
  );
};

export default EmptyDelegationState;
