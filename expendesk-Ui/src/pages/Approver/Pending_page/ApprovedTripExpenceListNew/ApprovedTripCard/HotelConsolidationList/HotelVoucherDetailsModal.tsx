import React from "react";
import { Box, Typography } from "@mui/material";
import CustomDialog from "../../../../../../components/Dialog/CustomDialog";
import InvoiceDetailCard from "../../../../../../components/invoicedetails/InvoiceDetails/InvoiceDetailCard";
import EligibilityBox from "../../../../../../components/EligibilityBox/EligibilityBox";
import { useTranslation } from "react-i18next";

interface VoucherDetailsModalProps {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  selectedVoucherData: any;
  storedEligibilityResponse: any;
  category?: string;
  date?: string;
  displayedConsolidatedList: any[];
  matchedVoucherList?: any[];
  fromNonTrip?: boolean;
  fetchTrips?: () => void;
  fetchInvoiceGroups?: () => void;
  claimedAmount?: string;
  onApproveNotification?: (data: any) => void;
  tabkey?: string;
  comparisonResult?: any;
  originalData?: any;
}

const HotelVoucherDetailsModal: React.FC<VoucherDetailsModalProps> = ({
  open,
  onClose,
  loading,
  selectedVoucherData,
  storedEligibilityResponse,
  category,
  date,
  displayedConsolidatedList,
  matchedVoucherList,
  fromNonTrip,
  fetchTrips,
  fetchInvoiceGroups,
  claimedAmount,
  onApproveNotification,
  tabkey,
  comparisonResult,
  originalData
}) => {
  const {t} =useTranslation()
  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      contentSx={{ p: 0 }}
      content={
        loading ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            Loading voucher details...
          </Box>
        ) : selectedVoucherData ? (
          <>
            {storedEligibilityResponse && 
            Array.isArray(storedEligibilityResponse) && 
            storedEligibilityResponse.length > 0 && (
              <Box sx={{ p: 1 }}>
                <Typography variant="body1" fontWeight="bold">
                 { t("Approver.EligibilityDetailsModal.EligibilityDetails")}
                </Typography>
                {storedEligibilityResponse.map((eligibilityItem: any, index: number) => (
                  <EligibilityBox
                    key={index}
                    eligibilityItem={eligibilityItem}
                    index={index}
                    totalItems={storedEligibilityResponse.length}
                  />
                ))}
              </Box>
            )}
            
            <InvoiceDetailCard
              selectedRow={selectedVoucherData}
              comparisonResult={comparisonResult}
              originalData={originalData}
              selecedData={selectedVoucherData}
              category={category ?? "defaultCategory"}
              date={date ?? "defaultDate"}
              consolidatedList={displayedConsolidatedList}
              setOpenVoucherModal={() => onClose()}
              matchedVoucherList={matchedVoucherList || []}
              fetchTrips={fetchTrips}
              fromNonTrip={fromNonTrip ?? false}
              fetchInvoiceGroups={fetchInvoiceGroups}
              claimedAmount={claimedAmount ?? "0"}
              is_report={false}
              from_consolidation={false}
              onApproveNotification={(data) => {
                if (onApproveNotification) {
                  onApproveNotification(data);
                }
                onClose();
              }}
              tabkey={tabkey ?? "hotel"}
            />
          </>
        ) : (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            No voucher data available
          </Box>
        )
      }
      actions={
        <Box sx={{ display: 'flex', gap: 1 }}>
          {/* Add any additional action buttons here if needed */}
        </Box>
      }
    />
  );
};

export default HotelVoucherDetailsModal;
