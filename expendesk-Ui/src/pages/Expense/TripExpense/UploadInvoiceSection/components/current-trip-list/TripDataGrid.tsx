import React, {useState} from 'react';
import { Box, Button, Typography } from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import {ThemeProvider } from '@mui/material/styles';
import DataGridTable from '../../../../../../components/DataGridaTable/DataGridTable';
import CustomTooltip from '../../../../../../components/ToolTip/ToolTip';
import { formatToDD_MM_YYYY } from '../../../../../../components/formatDate';
import theme_for_grid from '../../../../../../components/DataGridaTable/GridTheme';
import { parseInitialDate } from '../../../../../../components/utis/dateParsingmethod';
import EditIcon from '@mui/icons-material/Edit';
import TurnedInIcon from '@mui/icons-material/TurnedIn';
import SaveIcon from '@mui/icons-material/Save';
import { PostWorkflowPerDm } from '../../../../../../server/api/postWorkFlowPerDm';
import { authService } from '../../../../../../services/api';
import { useTranslation } from 'react-i18next';

interface Trip {
  id: number;
  trip_id: number;
  trip_name: string;
  from_date: string;
  to_date: string;
  project_code_list: string[];
  eligibility_type_id: number;
  description: string;
  advance_amount?: number;
}

interface TripDataGridProps {
  trips: Trip[];
  onEditTrip: (rowData: any) => void;
  onNavigate: (
    tripId: string,
    tripName: string,
    fromDate: string,
    toDate: string,
    projectCodeList: string[],
    eligibility_type_id: number,
    description: string,
    advance_amount: number,

  ) => void;
  onGoToSubmit?: (
    tripId: string,
    tripName: string,
    fromDate: string,
    toDate: string,
    projectCodeList: string[],
    eligibility_type_id: number,
    description: string,

  ) => void;
  isDirectIconNeeded?: boolean
  // onRefresh?: (rowData: any) => void;
  onRefresh?: (row: any) => Promise<void>;
}



const TripDataGrid: React.FC<TripDataGridProps> = ({
  trips,
  onNavigate,
  onEditTrip,
  isDirectIconNeeded = false,
  onGoToSubmit,
  onRefresh
}) => {
  const [alert, setAlert] = useState<{
    open: boolean;
    type: "success" | "error";
    message: string;
  }>({
    open: false,
    type: "success",
    message: "",
  });
  const { t } = useTranslation();
  const employee_id = authService.getEmployeeId();
  const baseColumns: GridColDef[] = [
    { field: "trip_id", headerName: t("expenseSelector.trip.table.TableTripId"), width: 100 },
    {
      field: "trip_name",
      headerName: t("expenseSelector.trip.table.TableTripName"),
      width: 200,
    },
    {
      field: "from_date",
      headerName: t("expenseSelector.trip.table.TableFromDate"),
      width: 150,
      type: 'date',
      valueGetter: (value: any, row: Trip) => {
        return parseInitialDate(row.from_date);
      },
      valueFormatter: (value: any) => {
        if (value instanceof Date) {
          return formatToDD_MM_YYYY(value);
        }
        return value;
      }
    },
    {
      field: "to_date",
      headerName: t("expenseSelector.trip.table.TableToDate"),
      width: 150,
      type: 'date',
      valueGetter: (value: any, row: Trip) => {
        return parseInitialDate(row.to_date);
      },
      valueFormatter: (value: any) => {
        if (value instanceof Date) {
          return formatToDD_MM_YYYY(value);
        }
        return value;
      }
    },
    {
      field: "description",
      headerName: t("expenseSelector.trip.table.EligibilityType"),
      width: 150,
      renderCell: (params: GridRenderCellParams) => {
        return params.value;
      }
    }
  ];

  const handleSubmitPerDm = async (employeeId: number, tripId: number) => {
    console.log("Submitting workflow for employeeId:", employeeId, "tripId:", tripId);
    try {
      const payload = {
        employee_id: employeeId,
        trip_id: tripId
      };
      const response = await PostWorkflowPerDm(payload);
      console.log("Workflow created:", response.data);
      if (response.data) {
        setAlert({
          open: true,
          type: "success",
          message: "Trip send successfully for approval",
        });
      }
    } catch (error: any) {
      console.error("Error creating workflow:", error);
    }
  };

  // Conditional icon column
  const iconColumn: GridColDef = {
    field: "statusIcon",
    headerName: t("expenseSelector.trip.table.ManageDraft"),
    width: 150,
    sortable: false,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => {
      const { trip_id, trip_name, from_date, to_date, project_code_list, eligibility_type_id, description } = params.row;
      const parsedFromDate = new Date(from_date);
      const isFutureDate = parsedFromDate > new Date();

      return (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <CustomTooltip title={isFutureDate ? t("common.Tripstart") : t("common.ManageDraft")}>
            <span>
              <Button
                startIcon={<TurnedInIcon />}
                onClick={() => {
                  // Add safety check before calling the function
                  if (onGoToSubmit) {
                    onGoToSubmit(
                      trip_id,
                      trip_name,
                      from_date,
                      to_date,
                      project_code_list,
                      eligibility_type_id,
                      description,
                    );
                  }
                }}
                disabled={isFutureDate}
              />
            </span>
          </CustomTooltip>
        </div>
      );
    },
  };

  // Action columns
  const actionColumns: GridColDef[] = [
    {
      field: "actions",
      headerName: t("expenseSelector.trip.table.AddExpense"),
      sortable: false,
      width: 120,

      renderCell: (params) => {
        const { trip_id, trip_name, from_date, to_date, project_code_list, eligibility_type_id, description, advance_amount } = params.row;

        const parsedFromDate = new Date(from_date);
        const isFutureDate = parsedFromDate > new Date();

        return (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <CustomTooltip title={isFutureDate ? t("expenseSelector.trip.table.FutureTrip") : t("expenseSelector.trip.table.AddExpense")}>
              <span>
                <Button
                  startIcon={<AddCircleIcon />}
                  onClick={() =>
                    onNavigate(
                      trip_id,
                      trip_name,
                      from_date,
                      to_date,
                      project_code_list,
                      eligibility_type_id,
                      description,
                      advance_amount
                    )
                  }
                  disabled={isFutureDate}
                />
              </span>
            </CustomTooltip>
          </div>
        );
      },
    },
    {
      field: "updateactions",
      headerName: t("expenseSelector.trip.table.UpdateTripDetails"),
      sortable: false,
      width: 170,

      renderCell: (params) => (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <CustomTooltip title={t("expenseSelector.trip.table.UpdateTripDetails")}>
            <span>
              <Button
                startIcon={<EditIcon />}
                onClick={() => {
                  onEditTrip(params.row);
                }}
              />
            </span>
          </CustomTooltip>
        </div>
      )
    },

    {
      field: "eligibility_type_id",
      headerName: t("common.submit"),
      width: 150,
      sortable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params: GridRenderCellParams) => {
        const { eligibility_type_id, trip_id } = params.row;

        if (eligibility_type_id === 4) {
          return (
            <div style={{ display: "flex", width: "100%", justifyContent: "center" }}>
              <CustomTooltip title={t("common.SubmitTrip")}>
                <span>
                  <Button
                    startIcon={<SaveIcon />}
                    onClick={async () => {
                      await handleSubmitPerDm(Number(employee_id), Number(trip_id));
                      if (onRefresh) {
                        await onRefresh(params.row);
                      }
                    }}
                    size="small"
                  />
                </span>
              </CustomTooltip>
            </div>
          );
        } else {
          return (
            <div style={{ display: "flex", width: "100%", justifyContent: "center", alignItems: "center" }}>
              <span style={{ color: '#999', fontSize: '14px' }}>N/A</span>
            </div>
          );
        }
      }
    }


  ];


  const columns: GridColDef[] = [
    ...baseColumns,
    ...(isDirectIconNeeded ? [iconColumn] : []), 
    ...actionColumns
  ];

  return (
    <ThemeProvider theme={theme_for_grid}>
      <Box sx={{ maxHeight: "100%", width: "100%" }}>
        {trips.length === 0 ? (
          <Box
            sx={{
              height: 200,
              minWidth: 700,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              border: "1px dashed",
              borderColor: "grey.400",
              borderRadius: 2,
              bgcolor: "grey.50",
              color: "text.secondary",
              gap: 1
            }}
          >
            <Typography variant="h6" color="text.primary">
              <b>{t('expenseSelector.trip.NoDaftTripFound')}</b>

            </Typography>
            <Typography variant="body2">
              <b>{t('expenseSelector.trip.NoDraftDesc')}</b>
            </Typography>
          </Box>
        ) : (
          <DataGridTable
            rows={trips}
            columns={columns}
            sx={{ height: "100%" }}
          />
        )}
      </Box>


    </ThemeProvider>
  );
};

export default TripDataGrid;