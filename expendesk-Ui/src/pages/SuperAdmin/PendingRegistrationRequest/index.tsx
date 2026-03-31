import React, { useEffect, useState, useRef } from "react";
import { Box, Button, FormControl, FormControlLabel, Radio, RadioGroup, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PostPendingRegistrationRequest } from "../../../server/api/postPendingRegistrationRequest";
import { authService } from "../../../services/api";
import { PostApproveRegistrationRequest } from "../../../server/api/postApproveRegistrationRequest";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { PendingRegistration } from "../../../intefaces/PendingRegistration";
import RegistrationTable from "./RegistrationTable";
import RegistrationModals from "./RegistrationModals";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { PostUpdateTrialConfig } from "../../../server/api/postUpdateTrialConfig";
import { PostStopTrial } from "../../../server/api/postStopTrial";
import { PostCheckClientCode } from "../../../server/api/postClientCodeCheck";

import { PostSuspendTrial } from "../../../server/api/postSuspendTrial";
import { PostRevokeTrialSuspension } from "../../../server/api/postRevokeTrialSuspension";
import EditTrialConfigDialog from "./EditTrialConfigDialog";
import { GetExtensionTrialConfigDefaults } from "../../../server/api/getTrialConfigDefaults";
import { PostExtendTrial } from "../../../server/api/postExtendTrial";
import { PostExtensionHistory } from "../../../server/api/postExtensionHistory";
import { PostUpdateExtension } from "../../../server/api/postUpdateExtension";


const PendingRegistrationRequest: React.FC = () => {
  const { t } = useTranslation();
  const [rows, setRows] = useState<PendingRegistration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const role_get_from_auth = authService.getListOfRole();
  const isAdmin = role_get_from_auth?.includes("ROLE_ADMIN");
  const clientCodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isClientCodeValid, setIsClientCodeValid] = useState(false);

  // Modal states
  const [openApproveModal, setOpenApproveModal] = useState(false);
  const [openRejectModal, setOpenRejectModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState<PendingRegistration | null>(null);

  const [isExtensionMode, setIsExtensionMode] = useState(false);


  const [maxWithBillInvoice, setMaxWithBillInvoice] = useState<number | "">("");
  const [maxWithoutBillInvoice, setMaxWithoutBillInvoice] = useState<number | "">("");
  const [trialDays, setTrialDays] = useState<number | "">("");
  const [noOfSeats, setNoOfSeats] = useState<number | "">("");
  const [maxApprovalLevels, setMaxApprovalLevels] = useState<number | "">("");

  const [extMaxWithBillInvoice, setExtMaxWithBillInvoice] = useState<number | "">("");
  const [extMaxWithoutBillInvoice, setExtMaxWithoutBillInvoice] = useState<number | "">("");
  const [extTrialDays, setExtTrialDays] = useState<number | "">("");
  const [extNoOfSeats, setExtNoOfSeats] = useState<number | "">("");
  const [extMaxApprovalLevels, setExtMaxApprovalLevels] = useState<number | "">("");
  const [editedExtensionRow, setEditedExtensionRow] = useState<any>(null);

  const [openEditTrialModal, setOpenEditTrialModal] = useState(false);

  const [originalTrialConfig, setOriginalTrialConfig] = useState({
    max_with_bill_invoice: 0,
    max_without_bill_invoice: 0,
    trial_days: 0,
    no_of_seats: 0,
    max_approval_levels: 0,
  });




  // Form states
  const [clientCodeInput, setClientCodeInput] = useState<string>("");
  const [schemaNameInput, setSchemaNameInput] = useState<string>("");
  const [dbUsernameInput, setDbUsernameInput] = useState<string>("");
  const [dbPasswordInput, setDbPasswordInput] = useState<string>("");
  const [rejectReason, setRejectReason] = useState<string>("");

  const [trialStatus, setTrialStatus] = useState("P");

  const [openStopTrialModal, setOpenStopTrialModal] = useState(false);
  const [openConfirmStopModal, setOpenConfirmStopModal] = useState(false);
  const [stopReason, setStopReason] = useState("");
  const [openSuspendModal, setOpenSuspendModal] = useState(false);
  const [openConfirmSuspendModal, setOpenConfirmSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [openRevokeSuspendModal, setOpenRevokeSuspendModal] = useState(false);

  const [extensionHistory, setExtensionHistory] = useState<any[]>([]);

  const [tabValue, setTabValue] = useState<number>(0);

  // Alert state
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });

  // Fetch pending requests
  const fetchData = async (
    tabIndex: number,
    status = trialStatus,
    retryCount = 2
  ) => {

    const pendingRegistrationPayload = {
      role: isAdmin ? "ADMIN" : "",
      registration_status: tabIndex === 1 ? status : "P",
      subscription_mode: tabIndex === 0 ? null : "T",
    };

    try {
      setLoading(true);
      const response = await PostPendingRegistrationRequest(
        pendingRegistrationPayload
      );
      setRows(response.data);
    } catch (error) {
      // retry automatically if API fails
      if (retryCount > 0) {
        setTimeout(() => {
          fetchData(tabIndex, status, retryCount - 1);
        }, 4000); // retry after 1 second
      } else {
        console.error("Error fetching registrations:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const isUpdateEnabled =
    !!editedExtensionRow ||                         // extension edited
    isExtensionMode ||                              // extension mode (allow always)
    extensionHistory.length === 0;

  useEffect(() => {
    fetchData(tabValue, trialStatus);
  }, [tabValue, trialStatus]);

  const handleEditTrial = async (row: PendingRegistration) => {

    setEditedExtensionRow(null);

    setSelectedRow(row);

    const expiredMode = trialStatus === "E";
    setIsExtensionMode(expiredMode);

    // ✅ Set DB values
    setMaxWithBillInvoice(row.max_with_bill_invoice || 0);
    setMaxWithoutBillInvoice(row.max_without_bill_invoice || 0);
    setTrialDays(row.trial_days || 0);
    setNoOfSeats(row.no_of_seats || 0);
    setMaxApprovalLevels(row.max_approval_levels || 0);

    // ✅ FETCH EXTENSION HISTORY (NEW)
    try {
      const historyRes = await PostExtensionHistory({
        client_id: row.client_id
      });

      const formattedHistory = (historyRes.data || []).map((item: any) => ({
        ...item,
        extension_date: new Date(item.extensionDate || item.extension_date)
          .toLocaleDateString("en-GB")
          .replace(/\//g, "-")
      }));

      setExtensionHistory(formattedHistory);

    } catch (error) {
      console.error("Failed to fetch extension history", error);
      setExtensionHistory([]);
    }

    // ✅ FETCH DEFAULTS IF EXTENSION MODE
    if (expiredMode) {
      try {
        const response = await GetExtensionTrialConfigDefaults();
        const data = response.data;

        setExtMaxWithBillInvoice(data.max_with_bill_invoice || 0);
        setExtMaxWithoutBillInvoice(data.max_without_bill_invoice || 0);
        setExtTrialDays(data.trial_days || 0);
        setExtNoOfSeats(data.no_of_seats || 0);
        setExtMaxApprovalLevels(data.max_approval_levels || 0);

      } catch (error) {
        console.error("Failed to load extension defaults", error);
      }
    }

    setOriginalTrialConfig({
      max_with_bill_invoice: row.max_with_bill_invoice || 0,
      max_without_bill_invoice: row.max_without_bill_invoice || 0,
      trial_days: row.trial_days || 0,
      no_of_seats: row.no_of_seats || 0,
      max_approval_levels: row.max_approval_levels || 0,
    });

    setOpenEditTrialModal(true);
  };

  const handleClientCodeChange = (value: string) => {
    const upperValue = value.toUpperCase();
    setClientCodeInput(upperValue);

    if (!upperValue) {
      setIsClientCodeValid(false);
      return;
    }

    if (clientCodeTimer.current) {
      clearTimeout(clientCodeTimer.current);
    }

    clientCodeTimer.current = setTimeout(async () => {
      try {
        const response = await PostCheckClientCode(upperValue);

        console.log("response", response)

        if (response.error) {
          setAlert({
            open: true,
            type: "error",
            message: response?.data || "Client code already exists",

          });
          setIsClientCodeValid(false);
        }

        if (response.status === 200) {
          setIsClientCodeValid(true);

        }

      } catch (error) {
        console.error("Error checking client code:", error);
      }
    }, 2000);
  };

  const handleSuspendTrial = (row: PendingRegistration) => {

    setSelectedRow(row);

    if (trialStatus === "S") {
      setOpenRevokeSuspendModal(true);
    } else {
      setSuspendReason("");
      setOpenSuspendModal(true);
    }

  };

  const handleStopTrial = (row: PendingRegistration) => {

    setSelectedRow(row);

    setMaxWithBillInvoice(row.max_with_bill_invoice || 0);
    setMaxWithoutBillInvoice(row.max_without_bill_invoice || 0);
    setTrialDays(row.trial_days || 0);
    setNoOfSeats(row.no_of_seats || 0);
    setMaxApprovalLevels(row.max_approval_levels || 0);

    setStopReason("");

    setOpenStopTrialModal(true);
  };

  const confirmStopTrial = async () => {

    if (!stopReason) {
      setAlert({
        open: true,
        type: "error",
        message: "Reason to stop trial is required",
      });
      return;
    }

    const payload = {
      client_id: selectedRow?.client_id,
      reason: stopReason
    };

    try {

      setLoading(true);

      const response = await PostStopTrial(payload);

      if (response.error === false) {

        setAlert({
          open: true,
          type: "success",
          message: response?.data?.message || "Trial stopped successfully"
        });

        setOpenConfirmStopModal(false);
        setOpenStopTrialModal(false);

        fetchData(tabValue);

      } else {

        setAlert({
          open: true,
          type: "error",
          message: response?.data || "Failed to stop trial"
        });

      }

    } catch (error) {

      console.error("Error stopping trial:", error);

    } finally {

      setLoading(false);

    }
  };

  const confirmRevokeSuspendTrial = async () => {

    const payload = {
      client_id: selectedRow?.client_id
    };

    try {

      setLoading(true);

      const response = await PostRevokeTrialSuspension(payload);

      if (response.error === false) {

        setAlert({
          open: true,
          type: "success",
          message: response?.data || "Trial suspension revoked successfully"
        });

        setOpenRevokeSuspendModal(false);

        fetchData(tabValue);

      } else {

        setAlert({
          open: true,
          type: "error",
          message: response?.data || "Failed to revoke suspension"
        });

      }

    } catch (error) {

      console.error("Error revoking suspension:", error);

    } finally {

      setLoading(false);

    }

  };

  // API calls
  const handleApprove = async (
    client_id: number,
    client_code: string,
    schema_name: string,
    db_username: string,
    db_password: string
  ) => {
    const payload =
      tabValue === 0
        ? {
          client_id,
          client_code,
          schema_name,
          db_username,
          db_password,
          status: "A",
        }
        : {
          client_id,
          client_code,
          schema_name,
          db_username,
          db_password,
          max_with_bill_invoice: maxWithBillInvoice,
          max_without_bill_invoice: maxWithoutBillInvoice,
          trial_days: trialDays,
          no_of_seats: noOfSeats,
          max_approval_levels: maxApprovalLevels,
          status: "A",
        };

    try {
      //setLoading(true);

      const response = await PostApproveRegistrationRequest(payload);

      if (response.error === false) {
        setAlert({
          open: true,
          type: "success",
          message: response?.data || "Registration approved successfully!",
        });

        // ✅ CLOSE MODAL ONLY ON SUCCESS
        setOpenApproveModal(false);

        // reset fields
        setClientCodeInput("");
        setSchemaNameInput("");
        setDbUsernameInput("");
        setDbPasswordInput("");
        setMaxWithBillInvoice("");
        setMaxWithoutBillInvoice("");
        setTrialDays("");
        setNoOfSeats("");

        await fetchData(tabValue);
      } else {
        setAlert({
          open: true,
          type: "error",
          message: response?.data || "Validation Error",
        });

      }
    } catch (error) {
      console.error("Error approving registration:", error);

      setAlert({
        open: true,
        type: "error",
        message: "Something went wrong while approving registration.",
      });

    } finally {
      setLoading(false);
    }
  };

  const confirmSuspendTrial = async () => {

    if (!suspendReason) {
      setAlert({
        open: true,
        type: "error",
        message: "Reason for suspension is required",
      });
      return;
    }

    const payload = {
      client_id: selectedRow?.client_id,
      reason: suspendReason
    };

    try {
      setLoading(true);
      const response = await PostSuspendTrial(payload);
      if (response.error === false) {

        setAlert({
          open: true,
          type: "success",
          message: response?.data?.message || "Trial suspended successfully"
        });
        setOpenConfirmSuspendModal(false);
        setOpenSuspendModal(false);
        fetchData(tabValue);
      } else {

        setAlert({
          open: true,
          type: "error",
          message: response?.data || "Failed to suspend trial"
        });

      }

    } catch (error) {
      console.error("Error suspending trial:", error);
    } finally {
      setLoading(false);
    }

  };

  const handleReject = async (client_id: number, reason: string) => {
    const payload = { client_id, status: "R", reason };
    try {
      setLoading(true);
      const response = await PostApproveRegistrationRequest(payload);
      if (response.error === false) {
        setAlert({
          open: true,
          type: "success",
          message: response?.data || "Registration rejected successfully!",
        });
        fetchData(tabValue);
      }
    } catch (error) {
      console.error("Error rejecting registration:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTrialConfig = async () => {

    try {
      if (extensionHistory.length > 0 && !editedExtensionRow && !isExtensionMode) {
        setAlert({
          open: true,
          type: "error",
          message: "Please edit extension history then Click On update"
        });
        return;
      }
      setLoading(true);

      let response;

      // ✅ CASE 1: EXTENSION ROW EDITED
      if (editedExtensionRow) {

        response = await PostUpdateExtension({
          clientId: selectedRow?.client_id,
          maxWithBillInvoice: editedExtensionRow.max_with_bill_invoice,
          maxWithoutBillInvoice: editedExtensionRow.max_without_bill_invoice,
          trialDays: editedExtensionRow.trial_days,
          noOfSeats: editedExtensionRow.no_of_seats,
          maxApprovalLevels: editedExtensionRow.max_approval_levels
        });

      }

      // ✅ CASE 2: EXTENSION MODE (NEW EXTENSION)
      else if (isExtensionMode) {

        response = await PostExtendTrial({
          clientId: selectedRow?.client_id,
          maxWithBillInvoice: Number(extMaxWithBillInvoice),
          maxWithoutBillInvoice: Number(extMaxWithoutBillInvoice),
          trialDays: Number(extTrialDays),
          noOfSeats: Number(extNoOfSeats),
          maxApprovalLevels: Number(extMaxApprovalLevels),
        });

      }

      // ✅ CASE 3: NORMAL EDIT (NO EXTENSION HISTORY)
      else {

        response = await PostUpdateTrialConfig({
          client_id: selectedRow?.client_id,
          max_with_bill_invoice: Number(maxWithBillInvoice),
          max_without_bill_invoice: Number(maxWithoutBillInvoice),
          trial_days: Number(trialDays),
          no_of_seats: Number(noOfSeats),
          max_approval_levels: Number(maxApprovalLevels),
        });

      }

      if (response.error === false) {

        setAlert({
          open: true,
          type: "success",
          message: response?.data?.message || "Success",
        });

        setEditedExtensionRow(null); // reset
        setOpenEditTrialModal(false);

        fetchData(tabValue);

      } else {

        setAlert({
          open: true,
          type: "error",
          message: response?.data || "Failed",
        });

      }

    } catch (error) {

      console.error("Error:", error);

    } finally {

      setLoading(false);

    }
  };

  // Modal action handlers
  const handleApproveSubmit = () => {
    if (!clientCodeInput || !schemaNameInput || !dbUsernameInput || !dbPasswordInput) {
      setAlert({
        open: true,
        type: "error",
        message: "Please fill all database fields before approving.",
      });
      return;
    }

    // ✅ Only validate for Trial tab
    if (tabValue === 1) {

      const withInvoice = Number(maxWithBillInvoice || 0);
      const withoutInvoice = Number(maxWithoutBillInvoice || 0);

      // ❌ If both are zero or empty
      if (withInvoice <= 0 && withoutInvoice <= 0) {
        setAlert({
          open: true,
          type: "error",
          message: "Either Max With Bill Invoice or Max Without Bill Invoice must be greater than 0.",
        });
        return;
      }

      // Optional: Validate other required fields
      if (!trialDays || trialDays <= 0) {
        setAlert({
          open: true,
          type: "error",
          message: "Trial Days must be greater than 0.",
        });
        return;
      }

      if (!noOfSeats || noOfSeats <= 0) {
        setAlert({
          open: true,
          type: "error",
          message: "Number of Seats must be greater than 0.",
        });
        return;
      }
    }

    handleApprove(
      selectedRow!.client_id,
      clientCodeInput,
      schemaNameInput,
      dbUsernameInput,
      dbPasswordInput
    );

  };

  const handleRejectSubmit = () => {
    if (!rejectReason) {
      setAlert({
        open: true,
        type: "error",
        message: "Please enter a reason for rejection.",
      });
      return;
    }
    handleReject(selectedRow!.client_id, rejectReason);
    setOpenRejectModal(false);
    setRejectReason("");
  };

  return (
    <>
      <Box sx={{ p: 3, bgcolor: "#fafafa" }}>
        {/* Header */}
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{ mb: 2, color: "primary.main" }}
        >
          {t("pendingRegistration.pendingRegistrationForm")}
        </Typography>

        {/* Tabs Section */}
        <Box
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            mb: 2,
            backgroundColor: "#fff",
            borderRadius: 2,
            boxShadow: 1,
            p: 1.5,
          }}
        >
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => {
              setTabValue(newValue);

              if (newValue === 1) {
                setTrialStatus("P"); // default trial filter
              }
            }}
            textColor="primary"
            indicatorColor="primary"
            sx={{
              mb: tabValue === 1 ? 1 : 0,
              "& .MuiTab-root": {
                fontWeight: 600,
                textTransform: "none",
              },
            }}
          >
            <Tab label="Registration" />
            <Tab label="Trial" />
          </Tabs>

          {tabValue === 1 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                px: 1,
                py: 0.5,
                backgroundColor: "#f8fafc",
                borderRadius: 1,
              }}
            >
              <Typography fontSize={14} fontWeight={600} color="text.secondary">
                Trial Status:
              </Typography>

              <FormControl>
                <RadioGroup
                  row
                  value={trialStatus}
                  onChange={(e) => setTrialStatus(e.target.value)}
                >
                  <FormControlLabel
                    value="P"
                    control={<Radio size="small" />}
                    label="Pending"
                  />
                  <FormControlLabel
                    value="A"
                    control={<Radio size="small" />}
                    label="Approved"
                  />
                  <FormControlLabel
                    value="S"
                    control={<Radio size="small" />}
                    label="Suspended"
                  />
                  <FormControlLabel
                    value="E"
                    control={<Radio size="small" />}
                    label="Expired"
                  />
                </RadioGroup>
              </FormControl>
            </Box>
          )}
        </Box>

        {/* Table Card */}
        <Box
          sx={{
            backgroundColor: "#ffffff",
            borderRadius: 2,
            boxShadow: 2,
            p: 2,
          }}
        >
          <RegistrationTable
            rows={rows}
            loading={loading}
            tabValue={tabValue}
            trialStatus={trialStatus}
            onView={(row) => {
              setSelectedRow(row);
              setOpenViewModal(true);
            }}
            onApprove={(row) => {
              setSelectedRow(row);
              setOpenApproveModal(true);
            }}
            onReject={(row) => {
              setSelectedRow(row);
              setOpenRejectModal(true);
            }}
            onEdit={(row) => handleEditTrial(row)}
            onStop={(row) => handleStopTrial(row)}
            onSuspend={(row) => handleSuspendTrial(row)}
          />
        </Box>

        {/* Modals */}
        <RegistrationModals
          openApproveModal={openApproveModal}
          onCloseApproveModal={() => {
            setOpenApproveModal(false);
            setClientCodeInput("");
            setSchemaNameInput("");
            setDbUsernameInput("");
            setDbPasswordInput("");
          }}
          clientCodeInput={clientCodeInput}
          //onClientCodeChange={setClientCodeInput}
          onClientCodeChange={handleClientCodeChange}
          schemaNameInput={schemaNameInput}
          onSchemaNameChange={setSchemaNameInput}
          dbUsernameInput={dbUsernameInput}
          onDbUsernameChange={setDbUsernameInput}
          dbPasswordInput={dbPasswordInput}
          onDbPasswordChange={setDbPasswordInput}
          onApproveSubmit={handleApproveSubmit}
          openViewModal={openViewModal}
          onCloseViewModal={() => setOpenViewModal(false)}
          selectedRow={selectedRow}
          openRejectModal={openRejectModal}
          onCloseRejectModal={() => {
            setOpenRejectModal(false);
            setRejectReason("");
          }}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
          onRejectSubmit={handleRejectSubmit}
          tabValue={tabValue}
          maxWithBillInvoice={maxWithBillInvoice}
          onMaxWithBillInvoiceChange={setMaxWithBillInvoice}
          maxWithoutBillInvoice={maxWithoutBillInvoice}
          onMaxWithoutBillInvoiceChange={setMaxWithoutBillInvoice}
          trialDays={trialDays}
          onTrialDaysChange={setTrialDays}
          noOfSeats={noOfSeats}
          onNoOfSeatsChange={setNoOfSeats}
          maxApprovalLevels={maxApprovalLevels}
          onMaxApprovalLevelsChange={setMaxApprovalLevels}
          isClientCodeValid={isClientCodeValid}
        />

        {/* Alert */}
        <CustomAlert
          open={alert.open}
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ ...alert, open: false })}
        />
      </Box>

      {/* <CustomDialog
        open={openEditTrialModal}
        onClose={() => setOpenEditTrialModal(false)}
        title="Edit Trial Configuration"
        maxWidth="sm"
        content={
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Max With Bill Invoice"
              type="number"
              value={maxWithBillInvoice}
              onChange={(e) =>
                setMaxWithBillInvoice(Number(e.target.value))
              }
            />

            <TextField
              label="Max Without Bill Invoice"
              type="number"
              value={maxWithoutBillInvoice}
              onChange={(e) =>
                setMaxWithoutBillInvoice(Number(e.target.value))
              }
            />

            <TextField
              label="Trial Days"
              type="number"
              value={trialDays}
              onChange={(e) =>
                setTrialDays(Number(e.target.value))
              }
            />

            <TextField
              label="No Of Seats"
              type="number"
              value={noOfSeats}
              onChange={(e) =>
                setNoOfSeats(Number(e.target.value))
              }
            />

            <TextField
              label="Max Approval Levels"
              type="number"
              value={maxApprovalLevels}
              onChange={(e) =>
                setMaxApprovalLevels(Number(e.target.value))
              }
            />
          </Box>
        }
        actions={
          <>
            <Button onClick={() => setOpenEditTrialModal(false)}>
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleUpdateTrialConfig}
            >
              Update
            </Button>
          </>
        }
      /> */}

      <EditTrialConfigDialog
        open={openEditTrialModal}
        onClose={() => setOpenEditTrialModal(false)}
        trialStartedOn={selectedRow?.trial_started_on}

        // 🔼 DB values
        maxWithBillInvoice={maxWithBillInvoice}
        setMaxWithBillInvoice={setMaxWithBillInvoice}
        maxWithoutBillInvoice={maxWithoutBillInvoice}
        setMaxWithoutBillInvoice={setMaxWithoutBillInvoice}
        trialDays={trialDays}
        setTrialDays={setTrialDays}
        noOfSeats={noOfSeats}
        setNoOfSeats={setNoOfSeats}
        maxApprovalLevels={maxApprovalLevels}
        setMaxApprovalLevels={setMaxApprovalLevels}
        extMaxWithBillInvoice={extMaxWithBillInvoice}
        setExtMaxWithBillInvoice={setExtMaxWithBillInvoice}
        extMaxWithoutBillInvoice={extMaxWithoutBillInvoice}
        setExtMaxWithoutBillInvoice={setExtMaxWithoutBillInvoice}
        extTrialDays={extTrialDays}
        setExtTrialDays={setExtTrialDays}
        extNoOfSeats={extNoOfSeats}
        setExtNoOfSeats={setExtNoOfSeats}
        extMaxApprovalLevels={extMaxApprovalLevels}
        setExtMaxApprovalLevels={setExtMaxApprovalLevels}
        extensionHistory={extensionHistory}
        handleUpdateTrialConfig={handleUpdateTrialConfig}
        isExtensionMode={isExtensionMode}
        onExtensionEdit={(row: any) => setEditedExtensionRow(row)}
        isUpdateEnabled={isUpdateEnabled}
      />

      <CustomDialog
        open={openStopTrialModal}
        onClose={() => setOpenStopTrialModal(false)}
        title="Stop Trial"
        maxWidth="sm"
        fullWidth
        content={
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Reason to Stop Trial"
              value={stopReason}
              onChange={(e) => setStopReason(e.target.value)}
              required
              multiline
              rows={3}
            />
          </Box>
        }
        actions={
          <>
            <Button onClick={() => setOpenStopTrialModal(false)}>
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={() => {

                if (!stopReason) {
                  setAlert({
                    open: true,
                    type: "error",
                    message: "Reason to stop trial is required",
                  });
                  return;
                }

                setOpenConfirmStopModal(true);
              }}
            >
              OK
            </Button>
          </>
        }
      />
      <CustomDialog
        open={openConfirmStopModal}
        onClose={() => setOpenConfirmStopModal(false)}
        title="Confirm"
        maxWidth="xs"
        content={
          <Typography>
            Are you sure to stop this trial?
          </Typography>
        }
        actions={
          <>
            <Button onClick={() => setOpenConfirmStopModal(false)}>
              No
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={confirmStopTrial}
            >
              Yes
            </Button>
          </>
        }
      />

      <CustomDialog
        open={openSuspendModal}
        onClose={() => setOpenSuspendModal(false)}
        title="Suspend Trial"
        maxWidth="sm"
        fullWidth
        content={
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Reason for Suspension"
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              required
              multiline
              rows={3}
            />
          </Box>
        }
        actions={
          <>
            <Button onClick={() => setOpenSuspendModal(false)}>
              Cancel
            </Button>

            <Button
              variant="contained"
              color="warning"
              onClick={() => {
                if (!suspendReason) {
                  setAlert({
                    open: true,
                    type: "error",
                    message: "Reason for suspension is required",
                  });
                  return;
                }

                setOpenConfirmSuspendModal(true);
              }}
            >
              OK
            </Button>
            <CustomDialog
              open={openConfirmSuspendModal}
              onClose={() => setOpenConfirmSuspendModal(false)}
              title="Confirm"
              maxWidth="xs"
              content={
                <Typography>
                  Are you sure to suspend this trial?
                </Typography>
              }
              actions={
                <>
                  <Button onClick={() => setOpenConfirmSuspendModal(false)}>
                    No
                  </Button>

                  <Button
                    variant="contained"
                    color="warning"
                    onClick={confirmSuspendTrial}
                  >
                    Yes
                  </Button>
                </>
              }
            />
          </>
        }
      />

      <CustomDialog
        open={openRevokeSuspendModal}
        onClose={() => setOpenRevokeSuspendModal(false)}
        title="Confirm"
        maxWidth="xs"
        content={
          <Typography>
            Are you sure to revoke this trial suspension?
          </Typography>
        }
        actions={
          <>
            <Button onClick={() => setOpenRevokeSuspendModal(false)}>
              No
            </Button>

            <Button
              variant="contained"
              color="success"
              onClick={confirmRevokeSuspendTrial}
            >
              Yes
            </Button>
          </>
        }
      />
    </>

  );
};

export default PendingRegistrationRequest;
