import { Paper, Typography } from '@mui/material';

const LatestTripDetails = () => {
  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Monthly Expenses
      </Typography>
      {/* Add your monthly expenses chart here */}
    </Paper>
  );
};

export default LatestTripDetails; 