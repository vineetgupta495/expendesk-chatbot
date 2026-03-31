import React, { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import ServiceBreakageList from "./ServiceBreakageList";
import { PostWorkflowActionForHotel } from "../../../server/api/postWorkflowActionForHotel";
import ActionButtons from "./HotelActionButtons";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

interface ServiceBreakageSectionProps {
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
  onApproveNotification?: (data: any) => void;
  nestedComparisonData?: any;
  originalData?: any;
  comparisonResult?: any;
}

const ServiceBreakageSection: React.FC<ServiceBreakageSectionProps> = ({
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
  comparisonResult,
  fetchTrips,
  fetchInvoiceGroups,
  setOpenVoucherModal,
  onRejectSubmit,
  setConsolidatedList,
  onApproveNotification,
}) => {
  // Check if current user has Accounts Role (value: 4)
  const isAccountsRole = localStorage.getItem("selectedRole") === "4";
  console.log("isAccountsRole", isAccountsRole)
  const consolidatedArray = Array.isArray(consolidatedList)
    ? consolidatedList
    : consolidatedList
      ? [consolidatedList]
      : [];

  const { t } = useTranslation();
  const [approvedAmount, setApprovedAmount] = useState<number>(
    selectedRow.claimed_amount
  );
  const queryClient = useQueryClient();

  const isDisabled = selecedData?.expense_status === "Q";

  useEffect(() => {
    setApprovedAmount(selectedRow.claimed_amount);
  }, [selectedRow]);

  const handleApprove = async (
    workflowAction: "A" | "R" | "Q",
    workflowComment: string | null = null
  ) => {
    const selectedVoucherId = selecedData?.voucher_id;
    if (!selectedVoucherId) {
      return;
    }

    const hotelGroup = (consolidatedArray || []).find(
      (g: any) => g.hotel_id === selectedVoucherId
    );

    if (!hotelGroup) {
      return;
    }

    const matchedVoucherList = (hotelGroup.consolidation_list || [])
      .flatMap((cons: any) => cons.voucher_list || [])
      .filter((v: any) => v.voucher_id === selectedVoucherId);

    if (matchedVoucherList.length === 0) {
      return;
    }

    const proportion =
      workflowAction === "R"
        ? 1
        : selectedRow.claimed_amount > 0
          ? approvedAmount / selectedRow.claimed_amount
          : 1;

    const updatedMatchedVoucherList = matchedVoucherList.map((voucher: any) => ({
      ...voucher,
      approved_amount: voucher.claimed_amount * proportion,
    }));

    const payload = {
      voucher_short_list: [],
      consolidation_list: [],
      approval_voucher_header_hotel: {
        work_flow_action: workflowAction,
        work_flow_comment: workflowComment,
        approval_voucher_hotel_list: updatedMatchedVoucherList,
      },
    };

    try {
      const response = await PostWorkflowActionForHotel(payload);
      queryClient.invalidateQueries({
        queryKey: ["myQueriesCount"],
      });
      if (onApproveNotification) onApproveNotification(response);
    } catch (err) {
      console.error("PostWorkflowActionForHotel failed:", err);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" fontWeight={600} color="primary" gutterBottom>
        {t("common.ServiceBreakage")}
      </Typography>

      <ServiceBreakageList
        serviceBreakage={serviceBreakage}
        nestedComparisonData={nestedComparisonData}
        originalData={originalData}
        selectedRow={selectedRow}
        consolidatedList={consolidatedArray}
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
      />

      {!isAccountsRole && (
        <Box mt={2} display="flex" justifyContent="space-between">
          <ActionButtons
            approvedAmount={approvedAmount}
            comparisonResult={comparisonResult}
            setApprovedAmount={setApprovedAmount}
            handleWorkflowAction={handleApprove}
            voucherId={selectedRow.voucher_id}
            isDisabled={isDisabled}
          />
        </Box>
      )}
    </Box>
  );
};

export default ServiceBreakageSection;