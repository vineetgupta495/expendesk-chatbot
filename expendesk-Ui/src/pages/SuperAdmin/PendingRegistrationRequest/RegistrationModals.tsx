import React, { useEffect, useState } from "react";
import {
  Button,
  TextField,
  Grid,
  IconButton,
  InputAdornment,
  Divider,
  Typography,
  Box,
  Tooltip,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { PendingRegistration } from "../../../intefaces/PendingRegistration";
import ClientDetailsContent from "./ClientDetailsContent";
import { useTranslation } from "react-i18next";
import { GetTrialConfigDefaults } from "../../../server/api/getTrialConfigDefaults";
import EditIcon from "@mui/icons-material/Edit";
import CancelIcon from "@mui/icons-material/Cancel";


interface RegistrationModalsProps {
  openApproveModal: boolean;
  onCloseApproveModal: () => void;
  clientCodeInput: string;
  onClientCodeChange: (value: string) => void;
  schemaNameInput: string;
  onSchemaNameChange: (value: string) => void;
  dbUsernameInput: string;
  onDbUsernameChange: (value: string) => void;
  dbPasswordInput: string;
  onDbPasswordChange: (value: string) => void;
  onApproveSubmit: () => void;

  openViewModal: boolean;
  onCloseViewModal: () => void;
  selectedRow: PendingRegistration | null;

  openRejectModal: boolean;
  onCloseRejectModal: () => void;
  rejectReason: string;
  onRejectReasonChange: (value: string) => void;
  onRejectSubmit: () => void;

  tabValue: number;

  maxWithBillInvoice: number | "";
  onMaxWithBillInvoiceChange: (value: number | "") => void;

  maxWithoutBillInvoice: number | "";
  onMaxWithoutBillInvoiceChange: (value: number | "") => void;

  trialDays: number | "";
  onTrialDaysChange: (value: number | "") => void;

  noOfSeats: number | "";
  onNoOfSeatsChange: (value: number | "") => void;

  maxApprovalLevels: number | "";
  onMaxApprovalLevelsChange: (value: number | "") => void;
  isClientCodeValid?: boolean;
}

const RegistrationModals: React.FC<RegistrationModalsProps> = (props) => {
  const {
    openApproveModal,
    onCloseApproveModal,
    clientCodeInput,
    onClientCodeChange,
    schemaNameInput,
    onSchemaNameChange,
    dbUsernameInput,
    onDbUsernameChange,
    dbPasswordInput,
    onDbPasswordChange,
    onApproveSubmit,
    openViewModal,
    onCloseViewModal,
    selectedRow,
    openRejectModal,
    onCloseRejectModal,
    rejectReason,
    onRejectReasonChange,
    onRejectSubmit,
    tabValue,
    maxWithBillInvoice,
    onMaxWithBillInvoiceChange,
    maxWithoutBillInvoice,
    onMaxWithoutBillInvoiceChange,
    trialDays,
    onTrialDaysChange,
    noOfSeats,
    onNoOfSeatsChange,
    maxApprovalLevels,
    onMaxApprovalLevelsChange,
    isClientCodeValid
  } = props;

  const theme = useTheme();
  const { t } = useTranslation();
  const [showDbPassword, setShowDbPassword] = useState(false);
  const [isEditable, setIsEditable] = useState(false);
  const [openEditConfirm, setOpenEditConfirm] = useState(false);
  const [openCancelConfirm, setOpenCancelConfirm] = useState(false);

  // ✅ Reusable non-negative integer handler
  const handleNonNegativeChange = (
    value: string,
    setter: (val: number | "") => void
  ) => {
    if (value === "") {
      setter("");
      return;
    }

    const num = Number(value);

    if (!isNaN(num) && num >= 0 && Number.isInteger(num)) {
      setter(num);
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case "P":
        return "Pending";
      case "A":
        return "Approved";
      case "R":
        return "Rejected";
      default:
        return "";
    }
  };

  useEffect(() => {
    if (openApproveModal && tabValue === 1) {
      GetTrialConfigDefaults()
        .then((res) => {
          const data = res.data;
          onMaxWithBillInvoiceChange(data.max_with_bill_invoice);
          onMaxWithoutBillInvoiceChange(data.max_without_bill_invoice);
          onTrialDaysChange(data.trial_days);
          onNoOfSeatsChange(data.no_of_seats);
          onMaxApprovalLevelsChange(data.max_approval_levels);
        })
        .catch((err) => {
          console.error("Error loading trial config", err);
        });
    }
  }, [openApproveModal]);

  return (
    <>
      {/* ================= APPROVE MODAL ================= */}
      <CustomDialog
        open={openApproveModal}
        onClose={onCloseApproveModal}
        title={t("approveRegistration.approveRegistrationForm")}
        maxWidth="md"
        titleBarColor={theme.palette.primary.main}
        content={
          <Grid container spacing={2}>
            {/* Database Section */}
            <Grid item xs={12}>
              <Typography fontWeight="bold" color="primary">
                Database Configuration
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t("approveRegistration.clientCode")}
                fullWidth
                value={clientCodeInput}
                onChange={(e) => onClientCodeChange(e.target.value.toUpperCase())
}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t("approveRegistration.schemaName")}
                fullWidth
                value={schemaNameInput}
                onChange={(e) => onSchemaNameChange(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t("approveRegistration.dbUsername")}
                fullWidth
                value={dbUsernameInput}
                onChange={(e) => onDbUsernameChange(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t("approveRegistration.dbPassword")}
                type={showDbPassword ? "text" : "password"}
                fullWidth
                value={dbPasswordInput}
                onChange={(e) => onDbPasswordChange(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowDbPassword((prev) => !prev)
                        }
                        edge="end"
                      >
                        {showDbPassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* ================= TRIAL SECTION ================= */}
            {tabValue === 1 && (
              <>
                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Grid container alignItems="center">
                    <Typography fontWeight="bold" color="secondary">
                      Trial Configuration
                    </Typography>

                    <Box display="flex" gap={1}>
                      {/* EDIT ICON */}
                      <Tooltip title="Edit Trial Configuration" arrow>
                        <span>
                          <IconButton
                            size="small"
                            disabled={isEditable}
                            onClick={() => setOpenEditConfirm(true)}
                            sx={{ color: theme.palette.primary.main }}
                          >
                            <EditIcon />
                          </IconButton>
                        </span>
                      </Tooltip>

                      {/* CANCEL ICON */}
                      {isEditable && (
                        <Tooltip title="Cancel Changes" arrow>
                          <IconButton
                            size="small"
                            onClick={() => setOpenCancelConfirm(true)}
                            sx={{ color: theme.palette.error.main }}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </Grid>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Max With Bill Invoice"
                    type="number"
                    fullWidth
                    disabled={!isEditable}
                    inputProps={{ min: 0, step: 1 }}
                    value={maxWithBillInvoice}
                    onChange={(e) =>
                      handleNonNegativeChange(
                        e.target.value,
                        onMaxWithBillInvoiceChange
                      )
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Max Without Bill Invoice"
                    type="number"
                    fullWidth
                    disabled={!isEditable}
                    inputProps={{ min: 0, step: 1 }}
                    value={maxWithoutBillInvoice}
                    onChange={(e) =>
                      handleNonNegativeChange(
                        e.target.value,
                        onMaxWithoutBillInvoiceChange
                      )
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Trial Days"
                    type="number"
                    fullWidth
                    disabled={!isEditable}
                    inputProps={{ min: 0, step: 1 }}
                    value={trialDays}
                    onChange={(e) =>
                      handleNonNegativeChange(
                        e.target.value,
                        onTrialDaysChange
                      )
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="No Of Seats"
                    type="number"
                    fullWidth
                    disabled={!isEditable}
                    inputProps={{ min: 0, step: 1 }}
                    value={noOfSeats}
                    onChange={(e) =>
                      handleNonNegativeChange(
                        e.target.value,
                        onNoOfSeatsChange
                      )
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Max Approval Levels"
                    type="number"
                    fullWidth
                    disabled={!isEditable}
                    inputProps={{ min: 0, step: 1 }}
                    value={maxApprovalLevels}
                    onChange={(e) =>
                      handleNonNegativeChange(
                        e.target.value,
                        onMaxApprovalLevelsChange
                      )
                    }
                  />
                </Grid>
              </>
            )}
          </Grid>
        }
        actions={
          <>
            <Button onClick={onCloseApproveModal}>
              {t("approveRegistration.cancel")}
            </Button>
            <Button variant="contained" onClick={onApproveSubmit} disabled={!isClientCodeValid}>
              {t("approveRegistration.approve")}
            </Button>
          </>
        }
      />

      {/* ================= VIEW MODAL ================= */}
      <CustomDialog
        open={openViewModal}
        onClose={onCloseViewModal}
        title={`${t("clientDetailsLabels.clientDetails")} ${selectedRow
          ? `(${getStatusText(selectedRow.registration_status)})`
          : ""
          }`}
        maxWidth="sm"
        fullWidth
        titleBarColor={theme.palette.primary.main}
        content={
          selectedRow && <ClientDetailsContent client={selectedRow} />
        }
        actions={
          <Button variant="contained" onClick={onCloseViewModal}>
            Close
          </Button>
        }
      />

      {/* ================= REJECT MODAL ================= */}
      <CustomDialog
        open={openRejectModal}
        onClose={onCloseRejectModal}
        title={t("rejectRegistration.rejectRegistrationForm")}
        titleBarColor={theme.palette.primary.main}
        content={
          <TextField
            autoFocus
            margin="dense"
            label={t("rejectRegistration.reason")}
            fullWidth
            variant="outlined"
            value={rejectReason}
            onChange={(e) =>
              onRejectReasonChange(e.target.value)
            }
          />
        }
        actions={
          <>
            <Button onClick={onCloseRejectModal}>
              {t("rejectRegistration.cancel")}
            </Button>
            <Button variant="contained" onClick={onRejectSubmit}>
              {t("rejectRegistration.reject")}
            </Button>
          </>
        }
      />

      <CustomDialog
        open={openEditConfirm}
        onClose={() => setOpenEditConfirm(false)}
        title="Confirmation"
        maxWidth="xs"
        content={
          <Typography>
            Are you sure to update default trial configuration values?
          </Typography>
        }
        actions={
          <>
            <Button onClick={() => setOpenEditConfirm(false)}>
              No
            </Button>

            <Button
              variant="contained"
              onClick={() => {
                setIsEditable(true);
                setOpenEditConfirm(false);
              }}
            >
              Yes
            </Button>
          </>
        }
      />
      <CustomDialog
        open={openCancelConfirm}
        onClose={() => setOpenCancelConfirm(false)}
        title="Confirmation"
        maxWidth="xs"
        content={
          <Typography>
            Do you want to cancel the changes?
          </Typography>
        }
        actions={
          <>
            <Button onClick={() => setOpenCancelConfirm(false)}>
              No
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={() => {
                setIsEditable(false);
                setOpenCancelConfirm(false);
              }}
            >
              Yes
            </Button>
          </>
        }
      />
    </>
  );
};

export default RegistrationModals;