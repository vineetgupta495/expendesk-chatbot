import React from "react";
import { Typography, Box } from "@mui/material";
import { Grid, Paper } from "@mui/material";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import InvoiceDetailCard from "../../../../../components/invoicedetails/InvoiceDetails/InvoiceDetailCard";
import NavigationComponent from "../../../../../components/InvoiceTypeHandler/NavigationComponent";

type Props = {
  open: boolean;
  onClose: () => void;
  voucherList: any[];
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  storedEligibilityResponse?: any;
  onApproveAndNext: (payload: any) => void;
  selecedData?: any;
  consolidatedList?: any[];
  from_consolidation?: boolean;
  openVoucherModal?: boolean;
  setOpenVoucherModal?: (val: boolean) => void;
  index: number;
  isApproved?: boolean;
  markAsApproved: (index: number) => void;
  fetchEligibility?: () => void;
  fetchTrips?: () => void;
};

const VoucherViewerDialog: React.FC<Props> = ({
  open,
  onClose,
  voucherList,
  selectedIndex,
  setSelectedIndex,
  storedEligibilityResponse,
  onApproveAndNext,
  selecedData,
  consolidatedList,
  from_consolidation,
  openVoucherModal,
  setOpenVoucherModal,
  index,
  isApproved,
  markAsApproved,
  fetchEligibility,
  fetchTrips
}) => {
  const handleNext = () => {
    if (selectedIndex < voucherList.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  // console.log("voucherList", voucherList[selectedIndex]);
  // console.log("EligibilityResponse", storedEligibilityResponse);
  // console.log("selecedData", voucherList);
  console.log("consolidatedList*1", consolidatedList);


  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      showCloseIcon
      maxWidth="xl"
      fullWidth
      title={
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Voucher Details (Non Composite Only)
          </Typography>
          <NavigationComponent
            currentIndex={selectedIndex}
            totalItems={voucherList.length}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        </Box>
      }
      contentSx={{ padding: "10px 24px" }}
      content={
        voucherList.length > 0 ? (
          <Box>
            {storedEligibilityResponse?.length > 0 && (
              <Paper
                elevation={2}
                sx={{
                  mb: 2,
                  p: 2,
                  backgroundColor: "#f5f5f5",
                  borderRadius: 2,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Eligibility Summary
                </Typography>
                <Box display="flex" justifyContent="space-between" flexWrap="wrap">
                  <Box width={{ xs: "100%", sm: "32%" }} mb={1}>
                    <Typography variant="body2" color="textSecondary">
                      Current Amount
                    </Typography>
                    <Typography variant="h6" color="primary">
                      ₹{storedEligibilityResponse[0].current_amount}
                    </Typography>
                  </Box>
                  <Box width={{ xs: "100%", sm: "32%" }} mb={1}>
                    <Typography variant="body2" color="textSecondary">
                      Eligible Amount
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      ₹{storedEligibilityResponse[0].eligible_amount}
                    </Typography>
                  </Box>
                  <Box width={{ xs: "100%", sm: "32%" }} mb={1}>
                    <Typography variant="body2" color="textSecondary">
                      Approved Amount
                    </Typography>
                    <Typography variant="h6" color="secondary">
                      ₹{storedEligibilityResponse[0].approved_amount}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            )}

            <InvoiceDetailCard
              key={voucherList[selectedIndex]}
              selectedRow={voucherList[selectedIndex]}
              is_report={false}
              onApproveSuccess={onApproveAndNext}
              setSelectedIndex={setSelectedIndex}
              selectedIndex={selectedIndex}
              voucherList={voucherList}
              selecedData={voucherList[selectedIndex]}
              consolidatedList={consolidatedList}
              from_consolidation={from_consolidation}
              openVoucherModal={openVoucherModal}
              setOpenVoucherModal={setOpenVoucherModal}
              index={index}
              isApproved={isApproved}
              markAsApproved={markAsApproved}
              fetchEligibility={fetchEligibility}
              fetchTrips={fetchTrips}

            />
          </Box>
        ) : null
      }
      actions={null}
    />
  );
}

export default VoucherViewerDialog;
