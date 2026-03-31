import React, { useEffect, useState } from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { GetDraftNonTripVoucherList } from "../../../server/api/getAllDraftVoucherNonTrip";
import { authService } from "../../../services/api";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";
import { useNavigate } from "react-router-dom";
import { getVoucherColumns } from "../../../components/utis/voucherColumns";
import LoadingBackdrop from "../../../components/Loader/Loader";
import { useTranslation } from "react-i18next";
import { getCityColumns } from "../../../components/utis/cityList/cityListColumns";
import { CityListInterface } from "../../../intefaces/CityListInterface";
import { PostUpdateCity } from "../../../server/api/postUpdateCity";
import EditCityDialog from "./EditCityDialog";
import CustomAlert from "../../../components/Alert/CustomAlert";
import AddTierDialog from "./AddTierDialog";
import DeleteConfirmationDialogContent from "../EmployeeCreation/DeleteConfirmationDialogContent";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { GetAllCityForTenant } from "../../../server/api/getAllCityForTenant";
const CityList = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [rows, setRows] = useState<CityListInterface[]>([]);
  const [selectedRows, setSelectedRows] = useState<CityListInterface[]>([]);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [isLoading, setIsloading] = useState<boolean>(false);
  const [tierDialogOpen, setTierDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cityToDelete, setCityToDelete] = useState<CityListInterface | null>(
    null,
  );
  const handleDeleteCity = (row: CityListInterface) => {
    setCityToDelete(row);
    setDeleteDialogOpen(true);
  };

  const [alert, setAlert] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({
    open: false,
    type: "success",
    message: "",
  });
  // const handleEditClick = (row: CityListInterface) => {
  //   setSelectedCity(row);
  //   setEditOpen(true);
  // };
  const handleEditClick = (row: CityListInterface) => {
    setDialogMode("edit");
    setSelectedCity(row);
    setEditOpen(true);
  };
  const confirmDeleteCity = async () => {
    if (!cityToDelete) return;

    try {
      await PostUpdateCity({
        city_id: cityToDelete.id,
        is_deleted: true, // 🔥 Soft delete
      });

      await fetchCities();

      setAlert({
        open: true,
        type: "success",
        message: "City deleted successfully",
      });
    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message: error?.response?.data?.error || "Failed to delete city",
      });
    } finally {
      setDeleteDialogOpen(false);
      setCityToDelete(null);
    }
  };

  const columns = getCityColumns(t, rows, handleEditClick, handleDeleteCity);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<CityListInterface | null>(
    null,
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setCityToDelete(null);
  };

 
  const handleSaveCity = async (cityData: CityListInterface) => {
    try {
      const payload = {
        city_id: dialogMode === "edit" ? cityData.id : null,
        city_name: cityData.city_name,
        state_id: cityData.state_id,
        tier_id: cityData.tier_id,
      };

      const response = await PostUpdateCity(payload);

      // 🔴 If backend sends error field → treat as failure
      if (response.data?.error) {
        setAlert({
          open: true,
          type: "error",
          message: response.data.error, // 👈 shows "Tier not found"
        });
        return; // stop execution
      }

      // ✅ Only success if no error
      await fetchCities();

      setAlert({
        open: true,
        type: "success",
        message:
          dialogMode === "edit"
            ? "City updated successfully!"
            : "City created successfully!",
      });

      setEditOpen(false);
    } catch (error: any) {
      setAlert({
        open: true,
        type: "error",
        message:
          error?.response?.data?.error ||
          error?.message ||
          "Operation failed. Please try again.",
      });
    }
  };

  const fetchCities = async (): Promise<void> => {
    try {
      setIsloading(true);
      //    const response = await GetDraftNonTripVoucherList(parsedEmployeeId);
      const cityResponse = await GetAllCityForTenant();
      console.log("cityResponse", cityResponse);
      const data = cityResponse.data || [];

      const filteredData = data.map((item: any) => ({
        id: item.city_id,
        city_name: item.city_name,
        state_name: item.state_name,
        state_id: item.state_id,
        tier: item.tier,
        tier_id: item.tier_id,
      }));

      setRows(filteredData || []);
      setIsloading(false);
    } catch (error) {
      setIsloading(false);
      console.error("Error fetching Cities", error);
    }
  };
  
  useEffect(() => {
    //  const employee_id = authService.getEmployeeId();
    //  const parsedEmployeeId = parseInt(employee_id?.toString() || '0', 10);
    fetchCities();
  }, []);
  return (
    <Box>
      <Paper sx={{ p: 3, minHeight: "60vh" }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography variant="h6" gutterBottom>
            {t("city.CityList")}
          </Typography>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
          >
            <Button
              variant="contained"
              onClick={() => {
                setDialogMode("add");
                setSelectedCity(null);
                setEditOpen(true);
              }}
            >
              Add City
            </Button>
            <Button variant="outlined" onClick={() => setTierDialogOpen(true)}>
              Add Tier
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/tierList")}
            >
              View Tiers
            </Button>
          </Stack>
          {/* <TripNonTripToogle 
                            onTripStatusChange={handleTripStatusChange}
                            initialValue={currentTripStatus}
                        /> */}
        </Stack>

        {/* <Box sx={{ mt: 2 }}>
                        {currentTripStatus === 'trip' ? (
                            <TripAccordionList 
                                key={state?.trip_id} 
                            />
                        ) : (
                            <NontripVoucherDraftExpenseList />
                        )}
                    </Box> */}

        <LoadingBackdrop open={isLoading} />
        <Box>
          {rows.length === 0 ? (
            <Box
              sx={{
                height: 200,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                border: "1px dashed",
                borderColor: "grey.400",
                borderRadius: 2,
                bgcolor: "grey.50",
                color: "text.secondary",
                gap: 1,
                mt: 2,
              }}
            >
              <Typography variant="h6" color="text.primary">
                {t("city.NoCitiesAdded")}
              </Typography>
              <Typography variant="body2">
                {t("city.Youhaven’tcreatedanycitiesyet")}
              </Typography>
            </Box>
          ) : (
            <>
              <DataGridTable
                getRowId={(row: any) => row.id}
                rows={rows}
                columns={columns}
                //processRowUpdate={handleRowUpdate}
                // checkboxSelection
                //   onRowSelectionModelChange={handleSelectionChange}
                sx={{
                  "& .MuiDataGrid-columnHeaders": {
                    color: "secondary.main",
                  },
                  "& .MuiDataGrid-cell": {
                    fontSize: "14px",
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    fontWeight: "bold",
                  },
                  // "& .editable-cell": {
                  //   cursor: "text",
                  //   borderBottom: "1px dashed #3d3939",
                  // },
                }}
                pageSize={8}
              />
              {/* {selectedRows.length > 0 && (
              <Box mt={2} display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  color="secondary"
                //   onClick={handleContinue}
                >
                  {t("draftVoucherTable.Continue")}
                </Button>
              </Box>
            )} */}
            </>
          )}
        </Box>
        <EditCityDialog
          mode={dialogMode}
          open={editOpen}
          city={selectedCity}
          onClose={() => setEditOpen(false)}
          onSave={handleSaveCity}
        />
        <AddTierDialog
          open={tierDialogOpen}
          onClose={() => setTierDialogOpen(false)}
          onSuccess={() => {
            setTierDialogOpen(false);
            fetchCities(); // Refresh city list to show new tier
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
              onConfirm={confirmDeleteCity}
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
export default CityList;
