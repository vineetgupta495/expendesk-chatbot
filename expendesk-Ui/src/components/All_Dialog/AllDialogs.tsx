import React, { useState, useEffect, useRef } from "react";
import CustomDialog from "../Dialog/CustomDialog";
import InvoiceDetailCard from "../invoicedetails/InvoiceDetails/InvoiceDetailCard";
import VoucherDetails from "../../pages/Dashboard/components/VoucherDetails";
import { theme } from "../../theme";
import { Typography } from "@mui/material";
import QueryViewer from "../../pages/Dashboard/components/QueryViewer";
import { PostEligibilityCheckApprover } from "../../server/api/postEligibilityApprover";
import EligibilityBox from "../EligibilityBox/EligibilityBox";
import { formatDate } from "../utis/dateParsingmethod";
import { useTranslation } from "react-i18next";
import ApproverQueryViewer from "../../pages/Dashboard/components/ApproverQueryViewer";
 
interface NonTripDialogsProps {
  openVoucherModal: boolean;
  setOpenVoucherModal: (val: boolean) => void;
  selectedRow: any;
  consolidatedList?: any[];
  selectedTripDto: any;
 
  openQueryDialog: boolean;
  setOpenQueryDialog: (val: boolean) => void;
  handleSendQuery: (msg: string) => void;
  queryData?: any;
  category?: string;
  date?: string;
  fetchTrips?: () => void;
  fromNonTrip?: boolean;
  fetchInvoiceGroups?: () => void;
  claimedAmount?: string;
 
  // ✅ New for thread dialog
  openThreadDialog: boolean;
  setOpenThreadDialog: (val: boolean) => void;
  conversation: any[];
  nextConversation?: any[];
  nextQueryData?: any[];
  tripName?: string;
  answerText: string;
  setAnswerText: (val: string) => void;
  isQueryFetchComplete?: boolean;
  matchedVoucherList?: any[];
  selecedData?: any;
  tripFromDate?: string;
  tripToDate?: string;
 
  onApproveNotification?: (payload: any) => void;
 
  tabkey?: string;
  comparisonResult?: any;
  originalData?: any;
  onSendApprover?: any
  currentTaskApprovedAmount?: any
  nextHasPendingParentQuery?: boolean;
  hasPendingParentQuery?: boolean;
}
 
const AllDialogs: React.FC<NonTripDialogsProps> = ({
  openVoucherModal,
  setOpenVoucherModal,
  selectedRow,
  consolidatedList,
  selecedData,
  isQueryFetchComplete,
  matchedVoucherList,
  openQueryDialog,
  setOpenQueryDialog,
  handleSendQuery,
  queryData,
  category,
  date,
  fetchTrips,
  fromNonTrip,
  fetchInvoiceGroups,
  claimedAmount,
 
  openThreadDialog,
  setOpenThreadDialog,
  conversation,
  nextConversation = [],
  nextQueryData = [],
  tripName,
  tripFromDate,
  tripToDate,
  answerText,
  setAnswerText,
  onApproveNotification,
  tabkey,
  comparisonResult,
  originalData,
  onSendApprover,
  currentTaskApprovedAmount,
  nextHasPendingParentQuery,
  hasPendingParentQuery
}) => {
  const [storedEligibilityResponse, setStoredEligibilityResponse] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation()
  const listOfRole = JSON.parse(localStorage.getItem("listOfRole") || "[]");
  const listOfRoleId = JSON.parse(localStorage.getItem("listOfRoleId") || "[]");
  const selectedRole = Number(localStorage.getItem("selectedRole"));
  const selectedRoleIndex = listOfRoleId.indexOf(selectedRole);
  const resolvedRole = selectedRoleIndex !== -1 ? listOfRole[selectedRoleIndex] : null;
 
  const isApprover = resolvedRole === "ROLE_APPROVER";
 
 
  const fetchEligibility = async () => {
    if (openVoucherModal) {
      const selectedVoucher = {
        ...selectedRow,
        from_date: formatDate(tripFromDate),
        to_date: formatDate(tripToDate),
      };
 
      try {
        const eligibilityResponse = await PostEligibilityCheckApprover([
          selectedVoucher, // spread directly
        ]);
        setStoredEligibilityResponse(eligibilityResponse.data);
      } catch (error) {
        console.error("Eligibility API Error:", error);
      }
    }
  };
 
  useEffect(() => {
    fetchEligibility();
  }, [openVoucherModal, selectedRow]);
 
  useEffect(() => {
    if (openVoucherModal && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [openVoucherModal]);
 
 
  return (
    <>
      {/* Voucher Details Dialog */}
      <CustomDialog
        open={openVoucherModal}
        showCloseIcon={true}
        onClose={() => setOpenVoucherModal(false)}
        content={
          selectedRow ? (
            <>
              {storedEligibilityResponse && Array.isArray(storedEligibilityResponse) && storedEligibilityResponse.length > 0 && (
                <>
                  <Typography variant="body1" fontWeight="bold">
                    {/* Eligibility Details */}
                    {t("Approver.EligibilityDetailsModal.EligibilityDetails")}
                  </Typography>
                  {storedEligibilityResponse.map((eligibilityItem, index) => (
                    <EligibilityBox
                      key={index}
                      eligibilityItem={eligibilityItem}
                    index={index}
                    totalItems={storedEligibilityResponse.length}
                    />
                  ))}
                </>
              )}
 
              <InvoiceDetailCard
                selectedRow={selectedRow}
                originalData={originalData}
                comparisonResult={comparisonResult}
                selecedData={selecedData}
                category={category ?? "defaultCategory"}
                date={date ?? "defaultDate"}
                consolidatedList={consolidatedList}
                setOpenVoucherModal={setOpenVoucherModal}
                matchedVoucherList={matchedVoucherList}
                fetchTrips={fetchTrips}
                fromNonTrip={fromNonTrip}
                fetchInvoiceGroups={fetchInvoiceGroups}
                claimedAmount={claimedAmount ?? "0"}
                is_report={false}
                from_consolidation={false}
                onApproveNotification={(data) => {
                  if (onApproveNotification) {
                    onApproveNotification(data);
                  }
                }}
                tabkey={tabkey}
              />
              {/* </div> */}
            </>
          ) : null
        }
        actions={null}
        maxWidth="xl"
        fullWidth
      />
 
      <CustomDialog
        open={openQueryDialog && !openThreadDialog}
        onClose={() => setOpenQueryDialog(false)}
        showCloseIcon
        title={
          <>
            <Typography variant="h5" fontWeight="bold">
              Vouchers with Submitter Reply
            </Typography>
            <Typography variant="body2" mt={0.5}>
              Review the vouchers answered by the submitter. Click the{" "}
              <strong>query icon</strong> to respond or view details.
            </Typography>
          </>
        }
        fullWidth
        fullScreen
        maxWidth="sm"
        titleBarColor={`linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`}
        content={
          <VoucherDetails
            status="queried"
            data={queryData}
            onSend={handleSendQuery}
            isQueryFetchComplete={isQueryFetchComplete}
          />
        }
      />
 
      <CustomDialog
        open={openThreadDialog}
        onClose={() => setOpenThreadDialog(false)}
        title={t("Approver.hotelConsolidation.QueryModalTitle")}
        fullWidth
        maxWidth="sm"
        titleBarColor={theme.palette.primary.main}
        content={
          isApprover ? (
            <ApproverQueryViewer
              previousQueries={conversation}
              nextQueries={nextConversation}
              tripName={tripName ?? ""}
              answer={answerText}
              onAnswerChange={setAnswerText}
              onSend={() => handleSendQuery(answerText)}
              onSendApprover={onSendApprover}
              nextHasPendingParentQuery={nextHasPendingParentQuery}
              hasPendingParentQuery={hasPendingParentQuery}
              currentTaskApprovedAmount={currentTaskApprovedAmount}
            />
          ) : (
            <QueryViewer
              queries={conversation}
              tripName={tripName ?? ""}
              answer={answerText}
              onAnswerChange={setAnswerText}
              onSend={() => handleSendQuery(answerText)}
            />
          )
        }
      />
 
    </>
  );
};
 
export default AllDialogs; 
 