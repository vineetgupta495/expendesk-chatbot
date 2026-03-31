import React from "react";
import { Grid, Stack } from "@mui/material";
import LiquorItemCard from "./LiquorItemCard";
import ServiceBreakageSection from "./ServiceBreakageSection";
import ExpenseApprovalSection from "./ExpenseApprovalSection";
import InvoiceImageCard from "../InvoiceImageCard";
import HotelLiquorBreakageCard from "../HotelLiquorBreakageCard";

interface InvoiceContentSectionProps {
  selectedRow: any;
  consolidatedList: any[];
  selecedData: any;
  is_report: boolean;
  matchedVoucherList?: any[];
  fromNonTrip?: boolean;
  category?: string;
  fetchTrips?: () => void;
  fetchInvoiceGroups?: () => void;
  setOpenVoucherModal?: (val: boolean) => void;
  onRejectSubmit: (reason: string) => void;
  setConsolidatedList?: (list: any[]) => void;
  onApproveSuccess?: (payload: any) => void;
  selectedIndex?: number;
  setSelectedIndex?: (index: number) => void;
  voucherList?: any[];
  from_consolidation?: boolean;
  index: number;
  isApproved?: boolean;
  markAsApproved: (index: number) => void;
  fetchEligibility?: () => void;
  onApproveNotification?: (payload: any) => void;
  tabkey?: string; 
  nestedComparisonData?: any;
  originalData?: any;
  comparisonResult?: any;
}

const InvoiceContentSection: React.FC<InvoiceContentSectionProps> = ({
  selectedRow,
  consolidatedList,
  selecedData,
  is_report,
  matchedVoucherList,
  fromNonTrip,
  category,
  fetchTrips,
  fetchInvoiceGroups,
  setOpenVoucherModal,
  onRejectSubmit,
  setConsolidatedList,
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
  nestedComparisonData,
  comparisonResult,
  originalData
}) => {
  const renderLiquorItems = () => {
    if (!selectedRow.liquor_items?.length) return null;

    if (selectedRow.invoice_type?.toLowerCase() === "hotel") {
      return (
        <HotelLiquorBreakageCard
          liquorItems={selectedRow.liquor_items}
          selectedRow={selectedRow}
          consolidatedList={consolidatedList || []}
          onApprove={(index, payload) =>
            console.log(`Approved liquor item ${index}:`, payload)
          }
          onRejectSubmit={(index, payload) =>
            console.log(`Rejected liquor item ${index}:`, payload)
          }
        />
      );
    }

    if (selectedRow.invoice_type?.toLowerCase() === "food"
    || 
    selectedRow.invoice_type?.toLowerCase() === "miscellaneous") {
      return (
        <>
          {selectedRow.liquor_items.map((item: any, index: number) => (
            <LiquorItemCard
              key={index}
              item={item}
              index={index}
              selectedRow={selectedRow}
              consolidatedList={consolidatedList}
            />
          ))}
          {!is_report && (
            <ExpenseApprovalSection
            selectedRow={selectedRow}
            comparisonResult={comparisonResult}
            consolidatedList={consolidatedList}
            selecedData={selecedData}
            is_report={is_report}
            matchedVoucherList={matchedVoucherList}
            fromNonTrip={fromNonTrip}
            category={category}
            fetchTrips={fetchTrips}
            fetchInvoiceGroups={fetchInvoiceGroups}
            setOpenVoucherModal={setOpenVoucherModal}
            onRejectSubmit={onRejectSubmit}
            setConsolidatedList={setConsolidatedList}
            from_consolidation={from_consolidation}
            onApproveSuccess={onApproveSuccess}
            setSelectedIndex={setSelectedIndex}
            selectedIndex={selectedIndex}
            voucherList={voucherList}
            index={index}
            isApproved={isApproved}
            markAsApproved={markAsApproved}
            fetchEligibility={fetchEligibility}
          />
          )}
        </>
      );
    }

    return null;
  };


  const renderServiceBreakage = () => {
    if (selectedRow.invoice_type?.toLowerCase() === "food"
    || 
    selectedRow.invoice_type?.toLowerCase() === "miscellaneous") return null;
    if (!selectedRow.service_breakage?.length) return null;

    return (
      <ServiceBreakageSection
        serviceBreakage={selectedRow.service_breakage}
        selectedRow={selectedRow}
        comparisonResult={comparisonResult}
        consolidatedList={consolidatedList}
        originalData={originalData} 
        selecedData={selecedData}
        nestedComparisonData={nestedComparisonData}
        is_report={is_report}
        matchedVoucherList={matchedVoucherList}
        fromNonTrip={fromNonTrip}
        category={category}
        fetchTrips={fetchTrips}
        fetchInvoiceGroups={fetchInvoiceGroups}
        setOpenVoucherModal={setOpenVoucherModal}
        onRejectSubmit={onRejectSubmit}
        setConsolidatedList={setConsolidatedList}
        onApproveNotification={(data) => {
          // Do parent level state update here
          if (onApproveNotification)
          {
            onApproveNotification(data);
          }
        }}
      />
    );
  };

  const renderExpenseApproval = () => {
    if (selectedRow.liquor_items?.length || selectedRow.service_breakage?.length) {
      return null;
    }

    return (
      <ExpenseApprovalSection
        selectedRow={selectedRow}
        consolidatedList={consolidatedList}
        comparisonResult={comparisonResult}
        selecedData={selecedData}
        is_report={is_report}
        matchedVoucherList={matchedVoucherList}
        fromNonTrip={fromNonTrip}
        category={category}
        fetchTrips={fetchTrips}
        fetchInvoiceGroups={fetchInvoiceGroups}
        setOpenVoucherModal={setOpenVoucherModal}
        onRejectSubmit={onRejectSubmit}
        setConsolidatedList={setConsolidatedList}
        from_consolidation={from_consolidation}
        onApproveSuccess={onApproveSuccess}
        setSelectedIndex={setSelectedIndex}
        selectedIndex={selectedIndex}
        voucherList={voucherList}
        index={index}
        isApproved={isApproved}
        markAsApproved={markAsApproved}
        fetchEligibility={fetchEligibility}
      />
    );
  };

  return (
    <Grid item xs={12} md={6}>
      <Stack spacing={2}>
        <InvoiceImageCard
          file_image={selectedRow.file_url}
          file_name={selectedRow.file_name}
        />
        {renderLiquorItems()}
        {renderServiceBreakage()}
        {renderExpenseApproval()}
      </Stack>
    </Grid>
  );
};

export default InvoiceContentSection;
