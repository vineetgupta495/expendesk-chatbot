import { Box, Button } from '@mui/material';

interface SubmitActionsProps {
  onBack: () => void;
  onSubmit: () => void;
}

const SubmitActions = ({ onBack, onSubmit }: SubmitActionsProps) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
      <Button
        variant="contained"
        color="inherit"
        onClick={onBack}
        sx={{ minWidth: 200 }}
      >
        Go Back
      </Button>
      <Button
        variant="contained"
        color="primary"
        onClick={onSubmit}
        sx={{ minWidth: 200 }}
      >
        Submit
      </Button>
    </Box>
  );
};

export default SubmitActions;
