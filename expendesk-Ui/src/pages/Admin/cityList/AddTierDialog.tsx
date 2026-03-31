import React, { useEffect, useState } from "react";
import { TextField, Button, Stack } from "@mui/material";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { PostUpdateTier } from "../../../server/api/postUpdateTier";

interface AddTierDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tierData?: any;
}

const AddTierDialog: React.FC<AddTierDialogProps> = ({
  open,
  onClose,
  onSuccess,
  tierData,
}) => {
  const [tierName, setTierName] = useState("");
  const [alert, setAlert] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({
    open: false,
    type: "success",
    message: "",
  });

  const isEditMode = !!tierData;

  useEffect(() => {
    if (open) {
      if (tierData) {
        setTierName(tierData.tier);
      } else {
        setTierName("");
      }
    }
  }, [tierData, open]);

  const handleSave = async () => {
    if (!tierName.trim()) {
      setAlert({
        open: true,
        type: "error",
        message: "Tier name is required",
      });
      return;
    }

    try {
      const payload = {
        tier_id: tierData?.tier_id || null, // ✅ IMPORTANT FIX
        tier: tierName.trim(),
      };

      const res = await PostUpdateTier(payload);

      setAlert({
        open: true,
        type: "success",
        message:
          res?.data?.message ||
          (isEditMode
            ? "Tier updated successfully"
            : "Tier created successfully"),
      });

      onSuccess();

      setTimeout(() => {
        onClose();
      }, 800);

    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message:
          error?.response?.data?.error || "Failed to save tier",
      });
    }
  };

  return (
    <>
      <CustomDialog
        open={open}
        onClose={onClose}
        title={isEditMode ? "Edit Tier" : "Add Tier"}
        fullWidth
        maxWidth="sm"
        content={
          <Stack spacing={2} mt={1}>
            <TextField
              label="Tier Name"
              value={tierName}
              onChange={(e) => setTierName(e.target.value)}
              fullWidth
              inputProps={{ maxLength: 50 }} 
            />
          </Stack>
        }
        actions={
          <>
            <Button onClick={onClose} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleSave} variant="contained">
              {isEditMode ? "Update" : "Create"}
            </Button>
          </>
        }
      />

      {/* ✅ Alert Component */}
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
    </>
  );
};

export default AddTierDialog;
