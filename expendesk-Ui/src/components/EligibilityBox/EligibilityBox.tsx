import React from "react";
import { Paper, Box, Typography, Grid } from "@mui/material";
import { formatDateddMMYYYY } from "../utis/dateParsingmethod";
import { useTranslation } from "react-i18next";
import { formatAmount } from "../utis/numberFormate";

interface EligibilityBoxProps {
  eligibilityItem: any;
   index: number;
   totalItems: number;
}

const EligibilityBox: React.FC<EligibilityBoxProps> = ({
  eligibilityItem,
  index,
  totalItems
}) => {
  const { t } = useTranslation()

  const dateFields = eligibilityItem.to_date
    ? [
      [t("FromDate.FromDate"), formatDateddMMYYYY(eligibilityItem.consolidation_date)],
      [t("FromDate.ToDate"), formatDateddMMYYYY(eligibilityItem.to_date)],
    ]
    : [[t("selfValidation.table.Date"), formatDateddMMYYYY(eligibilityItem.consolidation_date)]];
  return (
    <Paper
      sx={{
        mb: 1,
        p: 1,
      }}
    >

      <Grid container spacing={1} alignItems="center">
        {[
          ...dateFields,
          ...(eligibilityItem.category ? [[t("selfValidation.table.Category"), eligibilityItem.category]] : []),
          [t("Approver.EligibilityDetailsModal.OriginalBillAmount"), formatAmount(eligibilityItem.total_amount)],

          [t("Approver.EligibilityDetailsModal.ClaimedCurrentbill"), formatAmount(eligibilityItem.current_amount)],
          [
            t("Approver.EligibilityDetailsModal.EligibleAmount"),
            eligibilityItem?.eligible_amount === null || eligibilityItem?.eligible_amount === -1
              ? "No limit"
              : formatAmount(eligibilityItem.eligible_amount),
            "success.main"
          ],

          [
            t("Approver.EligibilityDetailsModal.AlreadyApprovedfromPrevious"),
            formatAmount(eligibilityItem.approved_amount),
            "secondary"
          ],

        ].map(([label, value, color], fieldIndex) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={fieldIndex}>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Typography
                variant="caption"
                color="textSecondary"
                fontWeight={500}
                sx={{ lineHeight: 1.1 }}
              >
                {label}:
              </Typography>
              <Typography
                variant="body2"
                fontWeight={600}
                color={color || "primary"}
                sx={{ whiteSpace: "nowrap", lineHeight: 1.2 }}
              >
                {value}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};

export default EligibilityBox;

