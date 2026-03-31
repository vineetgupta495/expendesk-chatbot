import React, { useEffect, useState } from "react";
import { TextField, Button, MenuItem, Stack } from "@mui/material";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { CityListInterface } from "../../../intefaces/CityListInterface";
import { GetStateCode } from "../../../server/api/getAllState";
import { GetAllTiers } from "../../../server/api/getAllTiers";


interface EditCityDialogProps {
  open: boolean;
  mode: "add" | "edit";
  city: CityListInterface | null;
  defaultTierId?: number; // 👈 NEW
  onClose: () => void;
  onSave: (updatedCity: CityListInterface) => void;
}
interface StateOption {
  state_id: number;
  state: string;
}

interface TierOption {
  tier_id: number;
  tier: string;
}

const EditCityDialog: React.FC<EditCityDialogProps> = ({
    mode,
  open,
  city,
  onClose,
  onSave,
  defaultTierId
}) => {
  const [formData, setFormData] = useState<CityListInterface | null>(null);
  const [stateOptions, setStateOptions] = useState<StateOption[]>([]);
  const [tierOptions, setTierOptions] = useState<TierOption[]>([]);

  // 🔹 Fetch States
  const getAllStateOptions = async () => {
    try {
      const response = await GetStateCode();
      setStateOptions(response.data || []);
    } catch (error) {
      console.error("Failed to fetch states", error);
    }
  };

  // 🔹 Fetch Tiers
  const getAllTierOptions = async () => {
    try {
      const response = await GetAllTiers();
      setTierOptions(response.data || []);
    } catch (error) {
      console.error("Failed to fetch tiers", error);
    }
  };


useEffect(() => {
  if (!open) return;

  getAllStateOptions();
  getAllTierOptions();

  if (mode === "edit" && city) {
    setFormData(city);
    return;
  }

  // 🔵 ADD MODE
  const initialTier =
    tierOptions.find(t => t.tier_id === defaultTierId);

  setFormData({
    id: 0,
    city_id: 0,
    city_name: "",
    state_id: 0,
    state_name: "",
    tier_id: defaultTierId || 0,
    tier: initialTier?.tier || "",
  });

}, [open, mode, city, defaultTierId]);
useEffect(() => {
  if (
    mode === "add" &&
    defaultTierId &&
    tierOptions.length > 0 &&
    formData
  ) {
    const selectedTier = tierOptions.find(
      (t) => t.tier_id === defaultTierId
    );

    if (selectedTier) {
      setFormData((prev) => ({
        ...prev!,
        tier_id: selectedTier.tier_id,
        tier: selectedTier.tier,
      }));
    }
  }
}, [tierOptions, defaultTierId]);

  const handleStateChange = (stateId: number) => {
    const selectedState = stateOptions.find(
      (s) => s.state_id === stateId
    );

    if (!formData || !selectedState) return;

    setFormData({
      ...formData,
      state_id: selectedState.state_id,
      state_name: selectedState.state,
    });
  };

  const handleTierChange = (tierId: number) => {
    const selectedTier = tierOptions.find(
      (t) => t.tier_id === tierId
    );

    if (!formData || !selectedTier) return;

    setFormData({
      ...formData,
      tier_id: selectedTier.tier_id,
      tier: selectedTier.tier,
    });
  };

  const handleChange = (
    field: keyof CityListInterface,
    value: any
  ) => {
    if (!formData) return;

    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSave = () => {
    if (formData) {
      onSave(formData);
    }
  };

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
        title={mode === "edit" ? "Edit City" : "Add City"}
      fullWidth
      maxWidth="sm"
      content={
        <Stack spacing={2} mt={1}>
          {/* City Name */}
          <TextField
            label="City Name"
            value={formData?.city_name || ""}
              onChange={(e) => {
    const value = e.target.value;

    // Allow only letters and spaces
    const filteredValue = value.replace(/[^A-Za-z\s]/g, "");

    handleChange("city_name", filteredValue);
  }}
            fullWidth
             inputProps={{ maxLength: 100 }} 
          />

          {/* State Dropdown */}
          <TextField
            select
            label="State"
            value={formData?.state_id || ""}
            onChange={(e) =>
              handleStateChange(Number(e.target.value))
            }
            fullWidth
          >
            {stateOptions.map((state) => (
              <MenuItem
                key={state.state_id}
                value={state.state_id}
              >
                {state.state}
              </MenuItem>
            ))}
          </TextField>

          {/* Tier Dropdown */}
<TextField
  select
  label="Tier"
  value={formData?.tier_id || ""}
  onChange={(e) =>
    handleTierChange(Number(e.target.value))
  }
  fullWidth
  disabled={!!defaultTierId} // 👈 IMPORTANT
>
            {tierOptions.map((tier) => (
              <MenuItem
                key={tier.tier_id}
                value={tier.tier_id}
              >
                {tier.tier}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      }
      actions={
    <>
      <Button onClick={onClose} variant="outlined">
        Cancel
      </Button>
      <Button onClick={handleSave} variant="contained">
        {mode === "edit" ? "Update" : "Create"}
      </Button>
    </>
  }
    />
  );
};

export default EditCityDialog;
