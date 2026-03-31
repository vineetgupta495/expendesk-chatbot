// components/DashboardHeader.tsx
import React from 'react';
import { Box } from '@mui/material';
import ExpenseTabs from './components/ExpenseTabs';
import AddExpenseCard from './components/AddExpenseCard';

interface Props {
  tab: number;
  setTab: (val: number) => void;
}

const DashboardHeader: React.FC<Props> = ({ tab, setTab }) => (

  <Box display="flex" justifyContent="space-between" alignItems="center" marginLeft={1}>
    <ExpenseTabs tab={tab} setTab={setTab} />
    <AddExpenseCard />
  </Box>

);

export default DashboardHeader;
