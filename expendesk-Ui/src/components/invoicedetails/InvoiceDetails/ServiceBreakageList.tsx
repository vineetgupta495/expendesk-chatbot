import React from "react";
import { Stack } from "@mui/material";
import ServiceBreakageCard from "./ServiceBreakageCard";

interface ServiceBreakageListProps {
  serviceBreakage: any[];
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
  nestedComparisonData?: any;
  originalData?: any;
}

const ServiceBreakageList: React.FC<ServiceBreakageListProps> = ({
  serviceBreakage,
  selectedRow,
  consolidatedList,
  selecedData,
  is_report,
  matchedVoucherList,
  fromNonTrip,
  category,
  nestedComparisonData,
  originalData,
  fetchTrips,
  fetchInvoiceGroups,
  setOpenVoucherModal,
  onRejectSubmit,
  setConsolidatedList,
}) => {

  const comparisonMap: Record<number, any> = {};

if (nestedComparisonData) {
  const data = Array.isArray(nestedComparisonData)
    ? nestedComparisonData[0]
    : nestedComparisonData; 

  ["accommodation_details", "food_details"].forEach((key) => {
    (data[key] || []).forEach((detail: any) => {
      comparisonMap[detail.voucher_detail_id] = detail;
    });
  });
}


  return (
    <Stack spacing={1}>
      {serviceBreakage.map((item: any, index: number) => {
        const fieldComparison = comparisonMap[item.voucher_detail_id] || {};
        return (
          <ServiceBreakageCard
            key={index}
            item={item}
            index={index}
            selectedRow={selectedRow}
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
            fieldComparison={fieldComparison} 
            originalData={originalData}
          />
        );
      })}
    </Stack>
  );
};

export default ServiceBreakageList;
