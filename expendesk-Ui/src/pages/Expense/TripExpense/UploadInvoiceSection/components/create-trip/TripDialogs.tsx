import React, { useState } from "react";
import { Typography, Button, Alert, Box } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CustomDialog from "../../../../../../components/Dialog/CustomDialog";
import WarningIcon from '@mui/icons-material/Warning';
import { useTranslation } from "react-i18next";
import { PostWorkflowPerDm } from '../../../../../../server/api/postWorkFlowPerDm';
import { authService } from "../../../../../../services/api";
import { useNavigate } from 'react-router-dom';
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface TripDialogsProps {
  successDialogOpen: boolean;
  errorDialogOpen: boolean;
  tripName: string;
  tripId: number | null;
  validationError: React.ReactNode | null;
  onSuccessDialogClose: () => void;
  onErrorDialogClose: () => void;
  startDate: Date | null;
  endDate: Date | null;
  overlapDialogOpen: boolean;
  onOverlapDialogClose: () => void;
  perDmDialogOpen?: boolean;
  onPerDmDialogClose: () => void;
}

const TripDialogs: React.FC<TripDialogsProps> = ({
  successDialogOpen,
  errorDialogOpen,
  tripName,
  tripId,
  validationError,
  onSuccessDialogClose,
  onErrorDialogClose,
  startDate,
  endDate,
  overlapDialogOpen,
  onOverlapDialogClose,
  perDmDialogOpen = false,
  onPerDmDialogClose
}) => {
  const now = new Date();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [alert, setAlert] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({
    open: false,
    type: "success",
    message: "",
  });
  const isFutureTrip =
    startDate && endDate && startDate > now && endDate > now;

  const employee_id = authService.getEmployeeId();

  const handleSubmitPerDm = async (employeeId: number, tripId: number) => {
    console.log("Submitting workflow for employeeId:", employeeId, "tripId:", tripId);
    try {
      const payload = {
        employee_id: employeeId,
        trip_id: tripId
      };
      const response = await PostWorkflowPerDm(payload);
      console.log("Workflow created:", response);
      if (!response.error) {
        setAlert({
          open: true,
          type: "success",
          message: "Trip send successfully for approval",
        });

        setTimeout(() => {
          onPerDmDialogClose();
          navigate('/dashboard');
        }, 1500);


      }
    } catch (error: any) {
      console.error("Error creating workflow:", error);
    }
  };

  return (
    <>
      <CustomDialog
        open={successDialogOpen && !perDmDialogOpen}
        onClose={onSuccessDialogClose}
        title={
          <CheckCircleOutlineIcon sx={{ color: "success.main", fontSize: 48 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              {t("common.NewTrip")} - <i>{tripName}</i> {t("common.Created!")}
            </Typography>
            <Typography>
              {t("common.newTripMsg")} <b><i>{tripId}</i></b>.{" "}
              {isFutureTrip ? (
                <>
                  {t("common.newTripMsg1")} <b><span style={{ color: 'red' }}>{t("common.newTripMsg2")}</span></b> {t("common.newTripMsg3")}{" "}
                  <b>{startDate && `${startDate.getDate().toString().padStart(2, '0')}-${(startDate.getMonth() + 1).toString().padStart(2, '0')}-${startDate.getFullYear()}`}</b>

                </>
              ) : (
                <>{t("common.newTripMsg4")} <b>{t("common.newTripMsg5")}</b> {t("common.newTripMsg6")}</>
              )}
            </Typography>
          </>
        }
        actions={
          <Button
            onClick={onSuccessDialogClose}
            variant="contained"
            color="secondary"
          >
            {t("common.Close")}
          </Button>
        }
      />

      <CustomDialog
        open={overlapDialogOpen}
        onClose={onOverlapDialogClose}
        title={
          <WarningIcon sx={{ color: "warning.main", fontSize: 48 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold", color: "warning.main" }}>
              {t("common.newTripMsg7")}
            </Typography>
            <Typography>
              {t("common.newTripMsg8")}
            </Typography>
          </>
        }
        actions={
          <Button
            onClick={onOverlapDialogClose}
            variant="contained"
            color="warning"
          >
            {t("common.OK")}
          </Button>
        }
      />

      {validationError}

      <CustomDialog
        open={errorDialogOpen}
        onClose={onErrorDialogClose}
        title="Error"
        content={
          <Alert severity="error">
            {t("common.newTripMsg9")}
          </Alert>
        }
        actions={
          <Button
            onClick={onErrorDialogClose}
            variant="contained"
            color="primary"
          >
            {t("common.OK")}
          </Button>
        }
      />
      <CustomDialog
        open={perDmDialogOpen}
        onClose={onPerDmDialogClose}
        title={
          <CheckCircleOutlineIcon sx={{ color: "success.main", fontSize: 48 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              {t("common.newTripMsg10")}
            </Typography>
            <Typography sx={{ mt: 2 }}>
              {t("common.newTripMsg11A")} <b>"{tripName}"</b> {t("common.newTripMsg11B")} <b>{tripId}</b>.
            </Typography>
            <Typography sx={{ mt: 1 }}>
              {t("common.newTripMsg12")}
            </Typography>
          </>
        }
        actions={
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              onClick={() => handleSubmitPerDm(Number(employee_id), Number(tripId))}
              variant="contained"
              color="primary"
              sx={{ minWidth: '100px' }}
            >
              {t("common.submit")}
            </Button>
            <Button
              onClick={onSuccessDialogClose}
              variant="contained"
              color="secondary"
              sx={{ minWidth: '100px' }}
            >
              {t("common.UploadBill")}
            </Button>
            <Button
              onClick={onPerDmDialogClose}
              variant="outlined"
              color="secondary"
              sx={{ minWidth: '100px' }}
            >
              {t("common.cancel")}
            </Button>
          </Box>
        }
      />

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />


    </>
  );
};

export default TripDialogs;
