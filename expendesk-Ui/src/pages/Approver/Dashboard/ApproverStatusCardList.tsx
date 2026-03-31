// components/StatusCardList.tsx
import React from "react";
import { Grid, Skeleton } from "@mui/material";
import StatusCard from "./Components/ApproverStatusCard";
import { useTranslation } from "react-i18next";

interface Props {
  statuses: any[];
  isTrip: boolean;
  isLoading: boolean;
}

const StatusCardList: React.FC<Props> = ({ statuses, isTrip, isLoading }) => {
  const { t } = useTranslation();
  const expectedStatusList = [
    "Pending",
   // "My Queries",
    "In Workflow",
    "Approved",
    "Rejected",
    "Partially Approved",
  ];
  const safeStatuses = Array.isArray(statuses) ? statuses : [];

  const mergedStatuses = expectedStatusList.map((expectedStatus) => {
    const matched = safeStatuses?.find((s) => s.status === expectedStatus);
    return (
      matched ?? {
        status: expectedStatus,
        trip: 0,
        voucher: 0,
        amount: 0,
      }
    );
  });

  // Filter out "Partially Approved" if isTrip is false or null
  const filteredStatuses = mergedStatuses.filter((status) => {
    if (status.status === "Partially Approved" && !isTrip) {
      return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <Grid
        container
        spacing={1}
        sx={{ flexWrap: "nowrap", overflowX: "auto" }}
      >
        {[...Array(6)].map((_, index) => (
          <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={index}>
            <Skeleton variant="rectangular" height={100} />
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={1} sx={{ flexWrap: "nowrap", overflowX: "auto" }}>
      {filteredStatuses.map((status, index) => (
        <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={index}>
          <StatusCard
            status={{
              ...status,
              status: t(`common.statuses.${status.status}`), // 👈 translated label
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