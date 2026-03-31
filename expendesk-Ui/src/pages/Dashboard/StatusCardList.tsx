import React from 'react';
import { Grid, Skeleton } from '@mui/material';
import StatusCard from './components/StatusCard';
import { useTranslation } from 'react-i18next';

interface Props {
  statuses: any[];
  isTrip: boolean;
  isLoading: boolean;
}

const StatusCardList: React.FC<Props> = ({ statuses, isTrip, isLoading }) => {
  const { t } = useTranslation();
  const expectedStatusList = [
    "Drafts",
    "In Process",
    "Approved",
    "Rejected",    
    "Partially Approved",
  
  ];
 const safeStatuses = Array.isArray(statuses) ? statuses : [];
  const mergedStatuses = expectedStatusList.map((expectedStatus) => {
    const matched = safeStatuses?.find(s => s.status === expectedStatus);
    console.log("the matched",matched)
    return matched ?? {
      status: expectedStatus,
      trip: 0,
      voucher: 0,
      amount: 0,
    };
  });

  console.log("the merge statuses",mergedStatuses)

  if (isLoading) {
    return (
      <Grid container spacing={1} sx={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
        {[...Array(6)].map((_, index) => (
          <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={index}>
            <Skeleton variant="rectangular" height={100} />
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={1} sx={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
      {mergedStatuses.map((status, index) => (
        <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={index}>
           <StatusCard
            status={{
              ...status,
              status: t(`common.statuses.${status.status}`), 
            }}
            isTrip={isTrip}
            originalStatus={status.status}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default StatusCardList;

