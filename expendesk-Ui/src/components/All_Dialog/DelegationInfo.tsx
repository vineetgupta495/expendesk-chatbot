import React from "react";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

type DelegationInfoProps = {
  delegatedBy: string;
  delegationOn: string;
  delegationFromDate: string;
  delegationToDate: string;
};

const DelegationInfo: React.FC<DelegationInfoProps> = ({
  delegatedBy,
  delegationOn,
  delegationFromDate,
  delegationToDate,
}) => {
  const {t} =useTranslation()
  return (
    <Box display="flex" flexDirection="column" gap={1.5} p={1}>
      <Typography variant="body2">
        <strong>{t("nonTrip.Delegatedby")}:</strong> {delegatedBy}
      </Typography>
      <Typography variant="body2">
        <strong>{t("nonTrip.DelegationDate")}:</strong> {delegationOn}
      </Typography>
      <Typography variant="body2">
        <strong>{t("nonTrip.DelegationFrom")}:</strong> {delegationFromDate}
      </Typography>
      <Typography variant="body2">
        <strong>{t("nonTrip.DelegationTo")}:</strong> {delegationToDate}
      </Typography>
    </Box>
  );
};

export default DelegationInfo;
