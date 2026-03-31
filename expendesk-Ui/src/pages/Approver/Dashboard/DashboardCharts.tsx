// components/DashboardCharts.tsx
import React from 'react';
import { Grid } from '@mui/material';
import { gridSpacing } from '../../../commonStyle';
import MonthWiseTotalExpense from './Components/MonthWiseTotalExpense';
import { ApprovalRateChart } from './Components/MonthWiseBillWiseExpense';
import { BudgetVsActual } from './Components/SubmittedBillsOverview';

const DashboardCharts = ({ isLoading }: { isLoading: boolean }) => (
  <Grid item xs={12} sx={{ mt: 2 }}>
    <Grid container spacing={gridSpacing}>
      <Grid item lg={4} md={12} sm={12} xs={12}>
        <Grid container spacing={gridSpacing}>
          <Grid item sm={12} xs={12} md={12} lg={12}>
            <MonthWiseTotalExpense isLoading={isLoading} />
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} md={12} lg={4.2}>
        <ApprovalRateChart />
      </Grid>

      <Grid item lg={3.8} md={12} xs={12}>
        <Grid container spacing={gridSpacing}>
          <Grid item sm={12} xs={12} md={12} lg={12}>
            <BudgetVsActual />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  </Grid>
);

export default DashboardCharts;
