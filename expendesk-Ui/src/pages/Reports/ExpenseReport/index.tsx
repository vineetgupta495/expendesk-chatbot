import { Box, Paper, Typography } from '@mui/material';

const ExpenseReport = () => {
  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Expense Report
        </Typography>
      </Paper>
    </Box>
  );
};

export default ExpenseReport; 