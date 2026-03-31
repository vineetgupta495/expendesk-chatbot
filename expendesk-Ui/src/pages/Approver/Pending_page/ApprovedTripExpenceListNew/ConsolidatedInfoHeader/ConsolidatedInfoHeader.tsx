import React, { useState, useEffect } from "react";
import { Paper, Box, Tooltip, IconButton, useTheme } from "@mui/material";
import InfoRow from "../../../../../components/InfoRow/InfoRow";
import NewReleasesSharpIcon from "@mui/icons-material/NewReleasesSharp";
import ExplanationDialog from "./ExplanationDialog";
import VoucherViewerDialog from "./VoucherViewerDialog";
import { PostEligibilityCheckApprover } from "../../../../../server/api/postEligibilityApprover"
import { formatDate } from "../../../../../components/formatDate";
import { useTranslation } from "react-i18next";
import { formatAmount } from "../../../../../components/utis/numberFormate";

type Props = {
  item: any;
  selecedData?: any;
  consolidatedList?: any[];
  fetchTrips?: () => void;
  hotelData?: any[];
};

const ConsolidatedInfoHeader: React.FC<Props> = ({ item, selecedData, consolidatedList, fetchTrips, hotelData }) => {
  const theme = useTheme();
  const [openReasonDialog, setOpenReasonDialog] = useState(false);
  const [openVoucherModal, setOpenVoucherModal] = useState(false);
  const [voucherList, setVoucherList] = useState<any[]>([]);
  const [selectedVoucherIndex, setSelectedVoucherIndex] = useState(0);
  const [storedEligibilityResponse, setStoredEligibilityResponse] = useState<any>(null);
  const [approvedMap, setApprovedMap] = useState<Record<number, boolean>>({});
  const { t } = useTranslation();


  const fetchEligibility = async () => {
    if (
      openVoucherModal &&
      voucherList.length > 0 &&
      selectedVoucherIndex >= 0
    ) {
      const selectedVoucher = voucherList[selectedVoucherIndex];

      try {
        const eligibilityResponse = await PostEligibilityCheckApprover([
          selectedVoucher,
        ]);
        setStoredEligibilityResponse(eligibilityResponse.data);
      } catch (error) {
        console.error("Eligibility API Error:", error);
      }
    }
  };

  useEffect(() => {
    fetchEligibility();
  }, [openVoucherModal, selectedVoucherIndex]);

  const markAsApproved = (index: number) => {
    setApprovedMap((prev) => ({ ...prev, [index]: true }));
    setTimeout(() => {
      if (index < voucherList.length - 1) {
        setSelectedVoucherIndex(index + 1);
      }
    }, 300);

    fetchEligibility();
  };


  const handleApproveAndGoNext = async (payload: any) => {
    const nextIndex = selectedVoucherIndex + 1;

    if (nextIndex < voucherList.length) {
      setSelectedVoucherIndex(nextIndex);

      const nextVoucher = voucherList[nextIndex];
      if (nextVoucher && nextVoucher.voucher_id) {
        try {
          const res = await PostEligibilityCheckApprover([nextVoucher]);
          setStoredEligibilityResponse(res.data);
        } catch (err) {
          console.error("Eligibility fetch error on next slide:", err);
        }
      }
    }
  };

  const getMatchedPairs = (consolidatedList: any[], hotelData: any[], eligibility_type_id?: number) => {
    if (!consolidatedList || !hotelData) return [];
    if (eligibility_type_id !== 3) return [];

    const hotelConsolidations = hotelData.flatMap(
      (h: any) => h.consolidation_list || []
    );

    return consolidatedList.flatMap((cl: any) => {
      return hotelConsolidations
        .filter(
          (hc: any) =>
            hc.consolidation_date === cl.consolidation_date && 
            hc.consolidation_id !== cl.consolidation_id     
        )
        .flatMap((hc: any) => [cl, hc]); 
    });
  };

  // Usage
  const matchedItems = getMatchedPairs(
    consolidatedList ?? [],
    hotelData ?? [],
    item.eligibility_type_id
  );



  console.log("matchedItems", matchedItems);

  const hasMatchedItems = matchedItems?.some(
    (m: any) => m.consolidation_date === item.consolidation_date
  );

  const totalClaimed =
    hasMatchedItems && matchedItems?.length > 0
      ? matchedItems
        .filter((m: any) => m.consolidation_date === item.consolidation_date)
        .reduce((sum, m: any) => sum + (m.claimed_amount ?? 0), 0)
      : item.claimed_amount ?? 0;

  const isExceeded =
    totalClaimed !== undefined &&
    item.eligibility_amount !== undefined &&
    item.eligibility_amount !== null &&
    totalClaimed > item.eligibility_amount;


  return (
    <Paper
      variant="outlined"
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        gap: 1.5,
        alignItems: "center",
        justifyContent: "space-between",
        p: 0.25,
        mb: 2,
        borderRadius: 2,
        border: `2px solid ${isExceeded ? theme.palette.error.main : theme.palette.success.main
          }`,
        backgroundColor: (theme) =>
          isExceeded ?  '#e6c0ba' : '#cbf5b3'

      }}
    >
      {item.to_date ? (
        <>
          <InfoRow
            label={t("generalConsolidation.tripStart")}
            value={formatDate(item.consolidation_date)}
          />
          <InfoRow
            label={t("generalConsolidation.tripEnd")}
            value={formatDate(item.to_date)}
          />
        </>
      ) : (
        <InfoRow
          label={t("generalConsolidation.date")}
          value={formatDate(item.consolidation_date)}
        />
      )}

      {item.expense_type && (<InfoRow label={t("generalConsolidation.category")} value={item.expense_type} />)}

      <InfoRow
        label={t("generalConsolidation.totalClaimed")}
        value={formatAmount(totalClaimed)}
        color={isExceeded ? "error.main" : "success.main"}
        fontWeight={600}
      />

      <InfoRow
        label={t("generalConsolidation.claimedForThisBill")}
        value={formatAmount(item.current_amount)}
        fontWeight={600}
      />
      {item.approved_amount !== undefined && item.approved_amount !== null && (
        <InfoRow
          label={t("generalConsolidation.approved")}
          value={formatAmount(item.approved_amount)}
          color={"success.main"}
          fontWeight={600}
        />
      )}

      {item.rejected_amount !== undefined && item.rejected_amount !== null && (
        <InfoRow
          label={t("generalConsolidation.rejected")}
          value={formatAmount(item.rejected_amount)}
          color={"error.main"}
          fontWeight={600}
        />
      )}

      <InfoRow
        label={item.eligibility_type_id === 3 ? t("generalConsolidation.eligibilityPerDay") : t("generalConsolidation.eligibility")}
        value={`${item.eligibility_amount === -1 || item.eligibility_amount == null
          ? 'No Limit'
          : formatAmount(item.eligibility_amount)
          }`}
      />

      {item.remarks && item.remarks !== "" && (
        <Box display="flex" alignItems="center" gap={1}>
          <Tooltip title={t("generalConsolidation.explanation")} arrow>
            <IconButton
              size="small"
              onClick={() => setOpenReasonDialog(true)}
              sx={{ color: "warning.main" }}
            >
              <NewReleasesSharpIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}


      <ExplanationDialog
        open={openReasonDialog}
        onClose={() => setOpenReasonDialog(false)}
        remarks={item.remarks}
      />

      <VoucherViewerDialog
        open={openVoucherModal}
        onClose={() => {
          setOpenVoucherModal(false);
          fetchTrips?.(); 
        }}

        voucherList={voucherList}
        selectedIndex={selectedVoucherIndex}
        setSelectedIndex={setSelectedVoucherIndex}
        storedEligibilityResponse={storedEligibilityResponse}
        onApproveAndNext={handleApproveAndGoNext}
        selecedData={selecedData}
        consolidatedList={[item]}
        from_consolidation={true}
        openVoucherModal={openVoucherModal}
        setOpenVoucherModal={setOpenVoucherModal}
        index={selectedVoucherIndex}
        isApproved={approvedMap[selectedVoucherIndex]}
        markAsApproved={markAsApproved}
        fetchEligibility={fetchEligibility}
        fetchTrips={fetchTrips}
      />
    </Paper>
  );
};

export default ConsolidatedInfoHeader;
