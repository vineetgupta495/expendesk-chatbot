import { memo, useMemo } from "react";
import { Grid } from "@mui/material";
import InfoField from "./InfoField";
import { formatDate } from "../../../../../components/formatDate";
import { useTranslation } from "react-i18next";

interface PerDMInfoGridProps {
  tripDto: any;
}

const PerDMInfoGrid = memo<PerDMInfoGridProps>(({ tripDto }) => {
  const { t } = useTranslation();

  const submittedDate = useMemo(() => {
    const date = tripDto.nonhotel?.[0]?.voucher_list?.[0]?.submitted_date;
    return date ? formatDate(date) : "";
  }, [tripDto.consolidation_list]);

  return (
    <Grid
      container
      spacing={1.5}
      alignItems="center"
      sx={{ minHeight: "auto", flexWrap: "nowrap" }}
    >
      <Grid item xs="auto">
        <InfoField label={t("common.FromDate")} value={tripDto.from_date} />
      </Grid>
      <Grid item xs="auto">
        <InfoField label={t("common.ToDate")} value={tripDto.to_date} />
      </Grid>
      <Grid item xs="auto">
        <InfoField label={t("common.SubmittedBy")} value={tripDto.employee_name} />
      </Grid>
      <Grid item xs="auto">
        <InfoField label={t("common.SubmitDate")} value={submittedDate} />
      </Grid>
      <Grid item xs="auto">
        <InfoField
          label={t("common.ClaimedAmount")}
          value={`${tripDto.claimed_amount}`}
          valueProps={{
            color: "success.main",
            fontWeight: 700,
          }}
        />
      </Grid>
      <Grid item xs="auto">
        <InfoField
          label={t("common.AdvancedAmount")}
          value={`${tripDto.advance_amount}`}
          valueProps={{
            color: "error.main",
            fontWeight: 700,
          }}
        />
      </Grid>
      <Grid item xs="auto">
        <InfoField
          label={t("common.EligiblityType")}
          value={`${tripDto.eligibility_type}`}
        />
      </Grid>
    </Grid>
  );
});

PerDMInfoGrid.displayName = "PerDMInfoGrid";
export default PerDMInfoGrid;
