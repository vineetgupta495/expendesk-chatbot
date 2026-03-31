import { Box, Typography, Grid, Button } from "@mui/material";
import MainCard from "../../../../../components/MainCard/MainCard";
import FileUploadArea from "../../../../../components/FileUpload/FileUploadComponent";
import FileList from "../../../../../components/FileList/FileList";
import ProceedButton from "../ProceedButton";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { createBlankVoucherData } from "../../../../../config";
import { Add } from "@mui/icons-material";
import { useState } from "react";
import ConfirmYesNoDialog from "../../../../../components/Dialog/YesNoDialog";
import CustomDialog from "../../../../../components/Dialog/CustomDialog";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
import { useVoucherCount } from "../../../../../layouts/hooks/useVoucherCount";

type ExpenseType = "Trip" | "Non-Trip" | "";

interface FileUploadSectionProps {
  expenseType: ExpenseType;
  uploadedFiles: File[];
  onFileUpload: (files: File[]) => void;
  onFileDelete: (index: number) => void;
  onLoadingChange: (loading: boolean) => void;
  draftFileData: any;
  savedFileData: any;
  createdTripData: any;
  createdTripId: number;
  comparisonResult?: any;
}

const FileUploadSection = ({
  expenseType,
  uploadedFiles,
  onFileUpload,
  onFileDelete,
  onLoadingChange,
  draftFileData,
  savedFileData,
  createdTripData,
  createdTripId,
  comparisonResult,
}: FileUploadSectionProps) => {
  const [openConfirmModal, setOpenConfirmModal] = useState(false);

  // const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);
  // const parsedWithoutBillCount = Number(localStorage.getItem("trialWithoutBillVoucherCount") || 0);

  // ── Trial config (static, fine in localStorage) ──────────────
  const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);

  // ── Live count from API — replaces localStorage count reads ──
  const { data: voucherCount } = useVoucherCount();
 const currentWithoutBillCount = voucherCount?.withoutBillCount ?? 0;

  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({ open: false, type: 'success', message: '' });
  // -----------------------------
  // Handle blank voucher creation
  // -----------------------------
  const handleCreateBlankVoucher = () => {
    setOpenConfirmModal(false);

    // limit check against live API count — never stale
    if (currentWithoutBillCount >= maxWithoutBill) {
      setOpenConfirmModal(false);
      setLimitDialogOpen(true);
      return;
    }

    // if (parsedWithoutBillCount >= maxWithoutBill) {
    //   setOpenConfirmModal(false);
    //   setLimitDialogOpen(true);
    //   return;
    // }

    // ✅ Update remaining count for header
    // const remainingWithoutBillLimit = maxWithoutBill - 1;
    // console.log("Remaining Without Bill Limit:", remainingWithoutBillLimit);
    // localStorage.setItem("maxWithoutBill", String(remainingWithoutBillLimit));

    const voucherDataArray = Array.isArray(draftFileData)
      ? [...draftFileData, createBlankVoucherData()]
      : draftFileData
        ? [draftFileData, createBlankVoucherData()]
        : [createBlankVoucherData()];

    navigate("/dashboard/expense/dataview", {
      state: {
        tripId: createdTripId,
        trip_data: createdTripData,
        voucher_data: voucherDataArray,
        comparisonResult: comparisonResult || null,
        addedBlankVoucherWithDraft: true,
      },
    });
  };

  // -----------------------------
  // Handle Add Without Invoice click
  // -----------------------------
  const handleAddWithoutInvoice = () => {
    if (uploadedFiles.length > 0) {
      setOpenConfirmModal(true); // show confirmation if files exist
    } else {
      handleCreateBlankVoucher(); // directly create if no files
    }
  };

  const { t } = useTranslation();
  const navigate = useNavigate();

  const getStepTitle = () => {
    let baseTitle = t("uploadInvoice.base");
    if (expenseType === "Trip") {
      return `${baseTitle} ${t("uploadInvoice.fortrip")}`;
    } else if (expenseType === "Non-Trip") {
      return `${baseTitle} ${t("uploadInvoice.fornon-trip")}`;
    }
    return baseTitle;
  };

  console.log("comparisonResult1", comparisonResult);

  return (
    <MainCard
      style={{ paddingTop: "0px" }}
      title={
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography
            variant="subtitle1"
            component="span"
            sx={{ fontWeight: "500px" }}
            color={expenseType || createdTripId ? "primary" : "text.disabled"}
          >
            <b>{getStepTitle()}</b>
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Add />}
            size="small"
            color="secondary"
            disabled={!expenseType && !createdTripId}
            onClick={handleAddWithoutInvoice}
          // onClick={() => {
          //     console.log('Without Bill Expenses clicked', createdTripData, createdTripId);
          //     let voucherDataArray: Array<Record<string, any>> = [];
          //     if (draftFileData && Array.isArray(draftFileData)) {
          //         voucherDataArray = [...draftFileData];
          //     } else if (draftFileData && !Array.isArray(draftFileData)) {
          //         voucherDataArray = [draftFileData];
          //     }

          //     voucherDataArray.push(createBlankVoucherData());

          //     navigate("/dashboard/expense/dataview", {
          //         state: {
          //             tripId: createdTripId,
          //             trip_data: createdTripData,
          //             voucher_data: voucherDataArray,
          //             comparisonResult: comparisonResult || null,
          //         },
          //     });
          // }}
          >
            {t("expenseSelector.trip.WithoutInvoiceExpensesButton")}
          </Button>
        </Box>
      }
      sx={{
        opacity: expenseType || createdTripId ? 1 : 0.7,
        transition: "opacity 0.3s ease-in-out",
      }}
    >
      <Box sx={{ p: 0 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={6}>
            <Box
              sx={{
                pointerEvents: expenseType || createdTripId ? "auto" : "none",
              }}
            >
              <FileUploadArea onFileUpload={onFileUpload} />
            </Box>
          </Grid>

          <Grid item xs={12} md={6} lg={6}>
            <Box
              sx={{
                pointerEvents: expenseType || createdTripId ? "auto" : "none",
              }}
            >
              <FileList
                files={uploadedFiles}
                onDelete={onFileDelete}
                draftFileData={draftFileData}
                savedFileData={savedFileData}
              />
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <ProceedButton
            files={uploadedFiles}
            onLoadingChange={onLoadingChange}
            draftFileData={draftFileData}
            comparisonResult={comparisonResult}
            savedFileData={savedFileData}
            disabled={expenseType.trim() === ""}
            {...(createdTripData && {
              tripData: createdTripData,
              tripId: createdTripId,
            })}
          />
        </Box>
      </Box>
      <ConfirmYesNoDialog
        open={openConfirmModal}
        onClose={() => setOpenConfirmModal(false)}
        title={t("expenseSelector.trip.ConfirmationTitle")}
        message={t("expenseSelector.trip.ConfirmationMessage")}
        onYes={handleCreateBlankVoucher}
      />

      <CustomDialog
        open={limitDialogOpen}
        onClose={() => setLimitDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        title={
          <AccessTimeFilledIcon sx={{ color: "#d32f2f", fontSize: 32 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              Upload Limit Exceeded
            </Typography>

            <Typography sx={{ color: "#555", mt: 1 }}>
              You have reached the maximum limit for uploading invoices without bills.
              Please contact your administrator or upgrade your plan to continue uploading.
            </Typography>
          </>
        }
        actions={
          <Button
            variant="contained"
            onClick={() => setLimitDialogOpen(false)}
            color="primary"
          >
            OK
          </Button>
        }
      />
    </MainCard>
  );
};

export default FileUploadSection;
