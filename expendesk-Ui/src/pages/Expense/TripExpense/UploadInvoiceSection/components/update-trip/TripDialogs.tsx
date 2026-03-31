import React from "react";
import { Typography, Button, Alert } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CustomDialog from "../../../../../../components/Dialog/CustomDialog";

interface TripDialogsProps {
  successDialogOpen: boolean;
  errorDialogOpen: boolean;
  tripName?: string;
  tripId?: number | null;
  validationError: React.ReactNode | null;
  onSuccessDialogClose: () => void;
  onErrorDialogClose: () => void;
  startDate?: Date | null;
  endDate?: Date | null;
  showMessage: string | null;
}

const TripDialogs: React.FC<TripDialogsProps> = ({
  successDialogOpen,
  errorDialogOpen,
  validationError,
  onSuccessDialogClose,
  onErrorDialogClose,
  showMessage,
}) => {

  return (
    <>
      {validationError ? (
        <CustomDialog
          open={errorDialogOpen}
          onClose={onErrorDialogClose}
          title="Error"
          content={
            <Alert severity="error">
              {showMessage}
            </Alert>
          }
          actions={
            <Button
              onClick={onErrorDialogClose}
              variant="contained"
              color="primary"
            >
              OK
            </Button>
          }
        />
      ) : (
        <CustomDialog
          open={successDialogOpen}
          onClose={onSuccessDialogClose}
          title={
            <CheckCircleOutlineIcon sx={{ color: "success.main", fontSize: 48 }} />
          }
          content={
            <Typography>
              {showMessage}
            </Typography>
          }
          actions={
            <Button
              onClick={onSuccessDialogClose}
              variant="contained"
              color="secondary"
            >
              Close
            </Button>
          }
        />
      )}

    </>
  );
};

export default TripDialogs;
