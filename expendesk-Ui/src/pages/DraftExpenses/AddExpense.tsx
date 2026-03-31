import React, { useMemo, useState } from "react";
import { Tooltip, IconButton } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { useNavigate } from "react-router-dom";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { Trip } from "../../intefaces/TripListInterface";
import { extractTripDetails } from "../../components/utis/organiseTripDetails";
import { GetDraftTripVoucher } from "../../server/api/getVoucherDraftsByTrip";
import { useTranslation } from "react-i18next";
import { isFutureTrip } from "./dateUtils";

interface AddExpenseProps {
  data: VoucherExtractedData[];
  tripDeatils: Trip;
}

const AddExpense: React.FC<AddExpenseProps> = ({ data, tripDeatils }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tripId, trip_data } = extractTripDetails(tripDeatils);
  const [loading, setLoading] = useState(false);
  const isAddExpenseDisabled = useMemo(
    () => isFutureTrip(trip_data?.from_date, trip_data?.to_date),
    [trip_data?.from_date, trip_data?.to_date]
  );
  const handleAddExpenseClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setLoading(true);

      let draftVouchers: VoucherExtractedData[] = data;
      let comparisonResult;

      if (!draftVouchers.length) {
        const response = await GetDraftTripVoucher(Number(tripId));
        console.log("Draft Vouchers Response:", response);
        //draftVouchers = response.data?.data || response.data || response.data?.voucher_drafts || [];
        draftVouchers = response.data?.voucher_drafts || [];
        comparisonResult = response.data?.comparison_results || null;
      }

      navigate("/dashboard/expense/progress", {
        state: {
          tripId,
          trip_data,
          path: "/dashboard/expense/expense-list",
          expense_status: "N",
          draftFileData: draftVouchers,
          comparisonResult: comparisonResult || null,
        },
      });
    } catch (error) {
      console.error("Error fetching draft vouchers:", error);
      alert("Failed to fetch draft vouchers. Please try again.");
    } finally {
      setLoading(false);
    }
  };



 return (
  <Tooltip
    title={
      isAddExpenseDisabled
        ? t("DraftExpenses.tripAccordian.FutureDateValidationForAdd")
        : t("DraftExpenses.tripAccordian.AddExpenses")
    }
    arrow
  >
    <span>
      {/* span wrapper is REQUIRED for disabled tooltip */}
      <IconButton
        size="small"
        color="primary"
        onClick={handleAddExpenseClick}
        disabled={loading || isAddExpenseDisabled}
      >
        <AddCircleOutlineIcon />
      </IconButton>
    </span>
  </Tooltip>
);

};

export default AddExpense;
