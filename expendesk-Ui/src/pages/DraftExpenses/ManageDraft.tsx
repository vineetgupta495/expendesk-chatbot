import React, { useMemo, useState } from "react";
import { Tooltip, IconButton } from "@mui/material";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import { useNavigate } from "react-router-dom";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { Trip } from "../../intefaces/TripListInterface";
import { extractTripDetails } from "../../components/utis/organiseTripDetails";
import { GetDraftTripVoucher } from "../../server/api/getVoucherDraftsByTrip";
import { useTranslation } from "react-i18next";
import { isFutureTrip } from "./dateUtils";
import CustomAlert from "../../components/Alert/CustomAlert";

interface ManageDraftProps {
  data?: VoucherExtractedData[];
  tripDeatils: Trip;
}

const ManageDraft: React.FC<ManageDraftProps> = ({ data = [], tripDeatils }) => {
  const navigate = useNavigate();
  const { tripId, trip_data } = extractTripDetails(tripDeatils);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const [alertState, setAlertState] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({
    open: false,
    type: "success",
    message: "",
  });

  /* ----------------------------------------------------
     ✅ Disable logic for future trips
  ---------------------------------------------------- */
  const isManageDraftDisabled = useMemo(
    () => isFutureTrip(trip_data?.from_date, trip_data?.to_date),
    [trip_data?.from_date, trip_data?.to_date]
  );

  const handleManageClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading || isManageDraftDisabled) return;

    try {
      setLoading(true);

      let draftVouchers: VoucherExtractedData[] = data;
      let comparisonResult;

      if (!draftVouchers.length) {
        const response = await GetDraftTripVoucher(Number(tripId));
        draftVouchers = response.data?.voucher_drafts || [];
        comparisonResult = response.data?.comparison_results || null;
      }

      if (!draftVouchers.length) {
        setAlertState({
          open: true,
          type: "error",
          message: "No draft vouchers available for this trip.",
        });
        return;
      }

      navigate("/dashboard/expense/dataview", {
        state: {
          voucher_data: draftVouchers,
          tripId,
          trip_data,
          path: "/dashboard/expense/expense-list",
          expense_status: "D",
          comparisonResult: comparisonResult || null,
        },
      });
    } catch (error) {
      alert("Failed to load draft vouchers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Tooltip
        title={
          isManageDraftDisabled
            ? t("DraftExpenses.tripAccordian.FutureDateValidationForManage")
            : t("DraftExpenses.tripAccordian.ManageDrafts")
        }
        arrow
      >
        <span>
          {/* span required for tooltip on disabled button */}
          <IconButton
            size="small"
            color="primary"
            onClick={handleManageClick}
            disabled={loading || isManageDraftDisabled}
          >
            <BookmarkBorderIcon
            />
          </IconButton>
        </span>

      </Tooltip>
      <CustomAlert
        open={alertState.open}
        type={alertState.type}
        message={alertState.message}
        onClose={() => setAlertState({ ...alertState, open: false })}
      />
    </>
  );
};

export default ManageDraft;
