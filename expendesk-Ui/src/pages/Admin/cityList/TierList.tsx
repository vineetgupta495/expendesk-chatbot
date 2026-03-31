import React, { useEffect, useState } from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { GetAllTiers } from "../../../server/api/getAllTiers";
import { PostUpdateTier } from "../../../server/api/postUpdateTier";
import CustomAlert from "../../../components/Alert/CustomAlert";

import { getTierColumns } from "./tierColumns";
import AddTierDialog from "./AddTierDialog";
import { useNavigate } from "react-router";
import EditCityDialog from "./EditCityDialog";
import { PostUpdateCity } from "../../../server/api/postUpdateCity";
import DeleteConfirmationDialogContent from "../EmployeeCreation/DeleteConfirmationDialogContent";
import CustomDialog from "../../../components/Dialog/CustomDialog";

interface TierInterface {
  tier_id: number;
  tier: string;
}

const TierList = () => {
  const [rows, setRows] = useState<TierInterface[]>([]);
  const [alert, setAlert] = useState<any>({ open: false });
  const navigate = useNavigate();
  const [tierDialogOpen, setTierDialogOpen] = useState(false);
  const [cityDialogOpen, setCityDialogOpen] = useState(false);

  const [selectedTier, setSelectedTier] = useState<TierInterface | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tierToDelete, setTierToDelete] = useState<TierInterface | null>(null);
  const fetchTiers = async () => {
    const res = await GetAllTiers();
    setRows(res.data || []);
  };

  useEffect(() => {
    fetchTiers();
  }, []);

  const handleEditTier = (row: TierInterface) => {
    setSelectedTier(row);
    setTierDialogOpen(true);
  };

  const handleAddCity = (row: TierInterface) => {
    setSelectedTier(row);
    setCityDialogOpen(true);
  };
  const handleDeleteTier = (row: TierInterface) => {
    setTierToDelete(row);
    setDeleteDialogOpen(true);
  };
  
  const confirmDeleteTier = async () => {
    if (!tierToDelete) return;

    try {
      await PostUpdateTier({
        tier_id: tierToDelete.tier_id,
        tier: tierToDelete.tier,
        is_deleted: "Y",
      });

      fetchTiers();

      setAlert({
        open: true,
        type: "success",
        message: "Tier deleted successfully",
      });
    } catch (error) {
      setAlert({
        open: true,
        type: "error",
        message: "Delete failed",
      });
    } finally {
      setDeleteDialogOpen(false);
      setTierToDelete(null);
    }
  };
  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setTierToDelete(null);
  };

  const columns = getTierColumns(
    handleEditTier,
    handleAddCity,
    handleDeleteTier,
  );

  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Typography variant="h6">Tier List</Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              onClick={() => {
                navigate("/admin/cityCreation");
              }}
            >
              Back to Cities
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                setSelectedTier(null);
                setTierDialogOpen(true);
              }}
            >
              Add Tier
            </Button>
          </Stack>
        </Stack>

        <Box mt={2}>
          <DataGridTable
            rows={rows}
            columns={columns}
            getRowId={(row) => row.tier_id}
            pageSize={8}
          />
        </Box>

        {/* Edit / Add Tier Dialog */}
        <AddTierDialog
          open={tierDialogOpen}
          onClose={() => setTierDialogOpen(false)}
          onSuccess={fetchTiers}
          tierData={selectedTier}
        />

        {/* Add City Dialog (tier preselected) */}
        <EditCityDialog
          open={cityDialogOpen}
          mode="add"
          city={null}
          defaultTierId={selectedTier?.tier_id}
          onClose={() => {
            setCityDialogOpen(false);
            setSelectedTier(null);
          }}
          onSave={async (cityData) => {
            try {
              // Call your existing save API
              await PostUpdateCity({
                city_id: null,
                city_name: cityData.city_name,
                state_id: cityData.state_id,
                tier_id: cityData.tier_id,
              });

              setAlert({
                open: true,
                type: "success",
                message: "City created successfully",
              });

              setCityDialogOpen(false);
            } catch (error: any) {
              setAlert({
                open: true,
                type: "error",
                message:
                  error?.response?.data?.error || "Failed to create city",
              });
            }
          }}
        />
        <CustomDialog
          open={deleteDialogOpen}
          onClose={closeDeleteDialog}
          fullWidth
          maxWidth="xs"
          content={
            <DeleteConfirmationDialogContent
              onCancel={closeDeleteDialog}
              onConfirm={confirmDeleteTier}
            />
          }
        />

        <CustomAlert
          open={alert.open}
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ ...alert, open: false })}
        />
      </Paper>
    </Box>
  );
};

export default TierList;
