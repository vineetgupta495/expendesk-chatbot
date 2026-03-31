import { GridColDef } from '@mui/x-data-grid';
import { theme } from '../../../theme';
import { IconButton, Stack, Typography, useTheme } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";


export const getCityColumns = (
  t: (key: string) => string,cities: any[],onEdit: (row: any) => void,onDelete: (row: any) => void
): GridColDef[] => [
    // { field: 'id', headerName: t('city.CityId'), width: 150 },
    { field: 'city_name', headerName: t('city.CityName'), width: 150 , editable: true, cellClassName: "editable-cell",},
    { field: 'tier', headerName: t('city.CityCategory'), flex: 1, editable: true, },
    { field: 'state_name', headerName: t('city.StateName'), flex: 1 , editable: true,},
      {
        field: "actions",
        headerName: t("employeeCreation.actions"),
        flex: 0.6,
        headerAlign: "left",
        align: "left",
        sortable: false,
        renderCell: (params) => {
          const adminEmployees = cities.filter(
            (emp: { roles: any[]; created_on: any; }) => 
              emp.roles?.some((role) => role.role_name === "Admin Role") && emp.created_on
          );

          return (
            <Stack direction="row" spacing={1}>
              <IconButton
              //  onClick={() => onEdit(params.row._index, params.row)}
              onClick={() => onEdit(params.row)}
                sx={{
                  color: theme.palette.primary.main,
                  "&:hover": { backgroundColor: theme.palette.primary.light + "20" },
                }}
              >
                <EditIcon sx={{ fontSize: 18 }} />
              </IconButton>

              <IconButton
                onClick={() => onDelete(params.row)}
                sx={{
                  color: theme.palette.error.main,
                  "&:hover": { backgroundColor: theme.palette.error.light + "20" },
                }}
                //disabled={!!isOldestAdmin}
              >
                <DeleteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Stack>
          );
        },
      }
   
  ];