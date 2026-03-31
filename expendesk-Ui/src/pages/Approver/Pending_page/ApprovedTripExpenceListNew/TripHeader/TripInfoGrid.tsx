import { memo, useMemo } from "react";
import { Grid } from "@mui/material";
import InfoField from "./InfoField";
import TripChips from "./TripChips";
import TripRemarkButton from "./TripRemarkButton";
import { formatDate } from "../../../../../components/formatDate";
import { useTranslation } from "react-i18next";
import { formatAmount } from "../../../../../components/utis/numberFormate";

interface TripInfoGridProps {
  tripDto: any;
  onOpenReasonDialog: () => void;
  onOpenDelegationDialog: () => void;
}

const TripInfoGrid = memo<TripInfoGridProps>(({
  tripDto,
  onOpenReasonDialog,
  onOpenDelegationDialog,
}) => {
  const { t } = useTranslation()
  const submittedDate = useMemo(() => {
    const date = tripDto.consolidation_list?.[0]?.voucher_list?.[0]?.submitted_date;
    return date ? formatDate(date) : "";
  }, [tripDto.consolidation_list]);

  return (
    <Grid container spacing={1.5} alignItems="center" sx={{ minHeight: 'auto' }}>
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
          value={formatAmount(tripDto.claimed_amount)}
          valueProps={{
            color: "success.main",
            fontWeight: 700
          }}
        />
      </Grid>
      <Grid item xs="auto">
        <InfoField
          label={t("common.AdvancedAmount")}
          value={formatAmount(tripDto.advance_amount)}
          valueProps={{
            color: "error.main",
            fontWeight: 700
          }}
        />
      </Grid>
      <Grid item xs="auto">
        <InfoField
          label={t("common.EligiblityType")}
          value={tripDto.eligibility_type}
        />
      </Grid>
      <Grid item xs="auto">
        <TripChips
          tripDto={tripDto}
          onOpenDelegationDialog={onOpenDelegationDialog}
        />
      </Grid>
      {tripDto.remarks && tripDto.remarks !== "" && (
        <Grid item xs="auto">
          <TripRemarkButton onOpenReasonDialog={onOpenReasonDialog} />
        </Grid>
      )}
    </Grid>
  );
});

TripInfoGrid.displayName = 'TripInfoGrid';
export default TripInfoGrid;
