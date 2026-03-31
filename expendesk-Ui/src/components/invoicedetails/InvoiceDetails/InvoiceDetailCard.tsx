import React, { useState } from "react";
import { Grid } from "@mui/material";
import InvoiceContentSection from "./InvoiceContentSection";
import DuplicateWarning from "./DuplicateWarning";
import { getInvoiceInfoData } from "../invoiceFieldSections";
import InvoiceDetailsSection from "../InvoiceDetailsSection";
import RejectVoucherDialog from "../../Dialog/RejectVoucherDialog";

interface InvoiceDetailCardProps {
  selectedRow?: any;
  category?: string;
  date?: string;
  consolidatedList?: any[];
  setConsolidatedList?: (list: any[]) => void;
  setOpenVoucherModal?: (val: boolean) => void;
  fetchTrips?: () => void;
  fetchInvoiceGroups?: () => void;
  fromNonTrip?: boolean;
  claimedAmount?: string | null;
  matchedVoucherList?: any[];
  selecedData?: any;
  is_report?: boolean;
  duplicate?: boolean;
  onApproveSuccess?: (payload: any) => void;
  selectedIndex?: number;
  setSelectedIndex?: (index: number) => void;
  voucherList?: any[];
  from_consolidation?: boolean;
  openVoucherModal?: boolean;
  index?: number;
  isApproved?: boolean;
  markAsApproved?: (index: number) => void;
  fetchEligibility?: () => void;
  onApproveNotification?: (payload: any) => void;
  tabkey?: string; // Added for tab key prop
  comparisonResult?: any;
  originalData?: any;

}

const InvoiceDetailCard: React.FC<InvoiceDetailCardProps> = ({
  selectedRow,
  category,
  selecedData,
  consolidatedList,
  fromNonTrip,
  setConsolidatedList,
  setOpenVoucherModal,
  fetchTrips,
  fetchInvoiceGroups,
  matchedVoucherList,
  is_report,
  duplicate,
  onApproveSuccess,
  selectedIndex,
  setSelectedIndex,
  voucherList,
  from_consolidation,
  index,
  isApproved,
  markAsApproved,
  fetchEligibility,
  onApproveNotification,
  comparisonResult,
  originalData,
  tabkey
}) => {

  const { infoSummary, groupedSections } = getInvoiceInfoData(selectedRow);
  const fieldComparison = comparisonResult?.field_comparison_results || {};
  const hotelComparison = Array.isArray(fieldComparison.accommodation_details)
    ? fieldComparison.accommodation_details
    : [];
  const foodComparison = Array.isArray(fieldComparison.food_details)
    ? fieldComparison.food_details
    : [];

  const nestedComparisonData = {
    accommodation_details: hotelComparison,
    food_details: foodComparison,
  };


  const handleReject = (reason: string) => {
    console.log("Rejected with reason:", reason);
  };

  return (
    <Grid item xs={12} md={6}>
      <DuplicateWarning is_report={!!is_report} duplicate={!!duplicate} />

      <Grid container spacing={2} alignItems="flex-start">
        <InvoiceDetailsSection
          selectedRow={selectedRow}
          infoSummary={infoSummary}
          groupedSections={groupedSections}
          comparisonResult={comparisonResult}
          originalData={originalData}
        />

        <InvoiceContentSection
          selectedRow={selectedRow}
          consolidatedList={consolidatedList || []}
          comparisonResult={comparisonResult}
          selecedData={selecedData}
          is_report={is_report || false}
          matchedVoucherList={matchedVoucherList}
          fromNonTrip={fromNonTrip}
          category={category}
          fetchTrips={fetchTrips}
          fetchInvoiceGroups={fetchInvoiceGroups}
          setOpenVoucherModal={setOpenVoucherModal}
          onRejectSubmit={handleReject}
          setConsolidatedList={setConsolidatedList}
          onApproveSuccess={onApproveSuccess}
          setSelectedIndex={setSelectedIndex}
          selectedIndex={selectedIndex}
          voucherList={voucherList}
          from_consolidation={from_consolidation}
          index={index ?? 0}
          isApproved={isApproved}
          markAsApproved={markAsApproved ?? (() => { })}
          fetchEligibility={fetchEligibility}
          onApproveNotification={(data) => {
            console.log("Approval notification received in parent 1:", data);
            // Do parent level state update here
            if (onApproveNotification) {
              onApproveNotification(data);
            }
          }}
          tabkey={tabkey}
          nestedComparisonData={nestedComparisonData}
          originalData={originalData}

        />
      </Grid>
    </Grid>
  );
};

export default InvoiceDetailCard;
