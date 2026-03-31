import React, { ReactNode } from "react";
import { Grid, Box } from "@mui/material";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";
import { QueryItem } from "../../../pages/Dashboard/components/QueryViewer";
import { isConfigPropertyEnabled } from "../../utis/configurationUtils";
import CustomAlert from "../../Alert/CustomAlert";
import MainCard from "../../MainCard/MainCard";
import TabbedQueryViewer from "./Component/TabbedQueryViewer";
import HotelExpenseTypeChangedWarning from "./Component/HotelExpenseTypeChangedWarning";
import DuplicateImageWarningComponent from "./Component/Duplicate/DuplicateImageWarningComponent";
import DescriptionRemarks from "./Component/DescriptionRemarks";

interface InvoiceFormLayoutProps {
  formData: VoucherExtractedData;
  alert: { open: boolean; type: 'success' | 'error'; message: string };
  onAlertClose: () => void;
  showBasicFieldsOnly?: boolean;
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean;
  fromSubmitter?: boolean;
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  onRemarksSubmit: (remarks: string) => void;
  commonFormFields: ReactNode;
  specificFormFields?: ReactNode;
  additionalContent?: ReactNode;
}

const InvoiceFormLayout: React.FC<InvoiceFormLayoutProps> = ({
  formData,
  alert,
  onAlertClose,
  showBasicFieldsOnly = false,
  fromSentBack,
  fromApproverSentBack,
  fromSubmitter,
  queries,
  queriesPrev,
  tripName,
  answer,
  onAnswerChange,
  isQueryFetchComplete,
  onSend,
  onRemarksSubmit,
  commonFormFields,
  specificFormFields,
  additionalContent,
}) => {
  const showDuplicateWarnings = 
    formData.is_manual !== "Y" &&
    ((isConfigPropertyEnabled("show_duplicate_vouchers_draft") &&
      Array.isArray(formData.duplicate_group_draft_vouchers) &&
      formData.duplicate_group_draft_vouchers.length > 0) ||
    (isConfigPropertyEnabled("show_duplicate_vouchers_submitted") &&
      Array.isArray(formData.duplicate_group_submitted_vouchers) &&
      formData.duplicate_group_submitted_vouchers.length > 0));

  return (
    <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={onAlertClose}
      />
      
      <MainCard
        elevation={3}
        sx={{ p: 1, mx: "auto", height: "100%", overflow: "visible" }}
      >
        <Grid container spacing={1}>
          <Grid item xs={12} md={12} sm={12}>
            {(fromApproverSentBack || fromSentBack) && (
              <TabbedQueryViewer
                queries={queries ?? []}
                queriesPrev={queriesPrev ?? []}
                tripName={tripName ?? ""}
                answer={answer ?? ""}
                onAnswerChange={onAnswerChange ?? (() => {})}
                isQueryFetchComplete={isQueryFetchComplete}
                onSend={onSend}
                fromSubmitter={fromSubmitter}
                readOnly={false}
              />
            )}
          </Grid>

          <Grid item xs={12}>
            <HotelExpenseTypeChangedWarning
              show={formData.hotel_expense_type_changed === "Y"}
            />
          </Grid>

          <Grid item xs={12} md={6} sm={6}>
            {showDuplicateWarnings && (
              <DuplicateImageWarningComponent
                data={formData}
                duplicateDraftVouchersData={
                  isConfigPropertyEnabled("show_duplicate_vouchers_draft")
                    ? formData.duplicate_group_draft_vouchers || []
                    : []
                }
                duplicateSubmittedVoucherData={
                  isConfigPropertyEnabled("show_duplicate_vouchers_submitted")
                    ? formData.duplicate_group_submitted_vouchers || []
                    : []
                }
              />
            )}
          </Grid>

          <Grid item xs={12} md={6} sm={6} display="flex" justifyContent="flex-end">
            {formData?.remarks !== undefined && !showBasicFieldsOnly && (
              <Grid item xs={12} md={6} sm={6}>
                <DescriptionRemarks
                  voucherId={formData?.voucher_id}
                  initialRemarks={formData?.remarks || ""}
                  onSubmit={onRemarksSubmit}
                />
              </Grid>
            )}
          </Grid>

          {commonFormFields}

          {!showBasicFieldsOnly && specificFormFields}

          {!showBasicFieldsOnly && additionalContent}

          <Grid item xs={12} md={6} sm={6}></Grid>
        </Grid>
      </MainCard>
    </Box>
  );
};

export default InvoiceFormLayout;