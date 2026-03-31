import { formatDateddMMYYYY } from "./dateParsingmethod";
import { useTranslation } from "react-i18next";

interface CreatedTripData {
  trip_name: string;
  from_date: string;
  to_date: string;
  project_id?: string[];
  eligibility_type_id?: number;
  description?: string;
  advance_amount?: number;
}

export const getTripAccordionData = (
  createdTripData: CreatedTripData | null,
  createdTripId: string | number | null
) => {
  const { t } = useTranslation();
  if (!createdTripData || !createdTripId) return null;

  console.log("createdTripData", createdTripData);

  if (createdTripData?.eligibility_type_id === 1) {
    createdTripData.description = "Per Day/Category";
  }

  return [
    {
      columns: [
        { label: t("common.tripName"), value: createdTripData.trip_name },
        { label: t("expenseSelector.trip.AccordionHeader.TripId"), value: createdTripId },
        { label: t("expenseSelector.trip.AccordionHeader.ProjectCode"), value: createdTripData.project_id?.join(", ") },
        { label: t("expenseSelector.trip.AccordionHeader.AdvanceAmount"), value: createdTripData.advance_amount },
      ],
    },
    {
      ccolumns: [
        { label: t("expenseSelector.trip.AccordionHeader.JourneyFromDate"), value: formatDateddMMYYYY(createdTripData.from_date) },
        { label: t("expenseSelector.trip.AccordionHeader.JourneyToDate"), value: formatDateddMMYYYY(createdTripData.to_date) },
        { label: t("expenseSelector.trip.AccordionHeader.EligibilityType"), value: createdTripData.description },
      ],
    },
  ];
};
