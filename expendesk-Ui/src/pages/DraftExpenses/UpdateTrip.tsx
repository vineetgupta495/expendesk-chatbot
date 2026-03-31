import React, { useState } from "react";
import { Tooltip, IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import UpdateTripComponent from "../Expense/TripExpense/UploadInvoiceSection/components/update-trip/UpdateTripComponent";
import { Trip } from "../../intefaces/TripListInterface";
import CustomDialog from "../../components/Dialog/CustomDialog";
import { useTranslation } from "react-i18next";

interface UpdateTripProps {
  trip: Trip;
  onTripUpdated?: () => void; 
}

const UpdateTrip: React.FC<UpdateTripProps> = ({ trip, onTripUpdated }) => {
  const {t} =useTranslation();
  const [open, setOpen] = useState(false);

 
  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(true);
  };

  
  const handleClose = () => {
    setOpen(false);
  };

  
  const handleDialogClose = (
    _event: object,
    _reason: "backdropClick" | "escapeKeyDown"
  ) => {
    setOpen(false);
    if (onTripUpdated) onTripUpdated();
  };

  return (
    <>
      <Tooltip title={t("DraftExpenses.tripAccordian.UpdateTrip")} arrow>
        <IconButton size="small" color="primary" onClick={handleOpen}>
          <EditIcon />
        </IconButton>
      </Tooltip>

      <CustomDialog
        open={open}
        onClose={handleDialogClose}
        title={`${t("DraftExpenses.tripAccordian.UpdateTrip")} - ${trip.trip_name}`}
        content={
          <UpdateTripComponent
            selectedTripData={trip}
            onGoBack={() => {
              handleClose();
              if (onTripUpdated) onTripUpdated();
            }}
            onClose={handleClose}
          />
        }
      />
    </>
  );
};

export default UpdateTrip;
