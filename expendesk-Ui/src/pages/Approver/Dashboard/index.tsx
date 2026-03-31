import React, { useState, useEffect } from 'react';
import { Box, Paper } from "@mui/material";
import DashboardHeader from './DashBoardHeader';
import StatusCardList from './ApproverStatusCardList';
import { ApproverDashboardCardData } from '../../../intefaces/ApproverSummaryInterface';

const staticTripStatuses: TripStatus[] = [
  { status: "Pending", trip: 0, voucher: 0, amount: 0.0 },
  { status: "Partial", trip: 0, voucher: 0, amount: 0.0 },
  { status: "Rejected", trip: 0, voucher: 0, amount: 0.0 },
  { status: "Approved", trip: 0, voucher: 0, amount: 0.0 }
];


const staticVoucherStatuses: NonTripStatus[] = [
  { status: "Pending", voucher: 0, amount: 0.0 },
  { status: "Partial", voucher: 0, amount: 0.0 },
  { status: "Rejected", voucher: 0, amount: 0.0 },
  { status: "Approved", voucher: 0, amount: 0.0 },
];

type TripStatus = { status: string; trip: number; voucher: number; amount: number };
type NonTripStatus = { status: string; voucher: number; amount: number };

const Dashboard = () => {
  const [tab, setTab] = useState(0);
  const [isLoading, setLoading] = useState(true);
  const [tripStatuses, setTripStatuses] = useState<TripStatus[]>([]);
  const [nonTripStatuses, setNonTripStatuses] = useState<NonTripStatus[]>([]);

  const handleProcessApproverSummaryData = (data: ApproverDashboardCardData[]) => {
    if (tab === 0) {
      setTripStatuses(data);
    } else {
      setNonTripStatuses(data);
    }
  };

  return (
    <>
      <Paper>
        <DashboardHeader tab={tab} setTab={setTab} 
       
        onApproverDashboardCardData= {handleProcessApproverSummaryData}
        />
        <Box p={1}>
          {tab === 0 && <StatusCardList statuses={tripStatuses} isTrip={true} isLoading={false} />}
          {tab === 1 && <StatusCardList statuses={nonTripStatuses} isTrip={false} isLoading={false} />}
        </Box>
      </Paper>
    </>
  );
};

export default Dashboard;