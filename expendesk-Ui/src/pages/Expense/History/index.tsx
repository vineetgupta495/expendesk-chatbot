import { Box, Paper, Typography } from '@mui/material';
const ExpenseHistory = () => {
  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Expense History
        </Typography>
      </Paper>
    </Box>
  );
};

export default ExpenseHistory; 