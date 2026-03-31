import { useMemo } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { IconButton, Stack, Typography, useTheme } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";


export interface DisplayCityData {
  id: string | number;
  city_id?: number;
  city_name: string;
  state_id: string;
  state_name?: string;  
  tier: string;

   role_ids?: (string | number)[];
   _index: number;
}

interface UseCityColumnsProps {
  onEdit: (index: number, employee: DisplayCityData) => void;
  onDelete: (index: number) => void;
  cities?: any;
  t?: any;
}


const DEFAULT_EMPTY_OPTIONS: { label: string; value: string }[] = [];

export const useCityColumns = ({
  onEdit,
  onDelete,

  t = (key: string) => key,
  cities
}: UseCityColumnsProps) => {
  const theme = useTheme();

  // Helper to get label - prioritizes direct name from employee data, falls back to mapping
  const getLabel = (
    directName: string | undefined | null,
    options: { label: string; value: string }[] | undefined | null,
    value?: string | number
  ): string => {
    // First priority: Use direct name from employee data
    if (directName && directName.trim() !== "") {
      return directName;
    }

    // Second priority: Map from options (when master data is loaded)
    if (!Array.isArray(options) || options.length === 0) {
      return "--";
    }
    if (value === undefined || value === null || value === "") {
      return "--";
    }

    try {
      const found = options.find((opt) => {
        if (!opt || typeof opt.value === 'undefined') {
          return false;
        }
        return opt.value.toString() === String(value);
      });
      return found?.label || "--";
    } catch (error) {
      console.error("Error in getLabel:", error);
      return "--";
    }
  };

  const columns: GridColDef<DisplayCityData>[] = useMemo(
    () => [
      // {
      //   field: "id",
      //   headerName: t("city.CityId"),
      //   flex: 1,
      //   headerAlign: "left",
      //   align: "left",
      //   renderCell: (params) => (
      //     <Typography variant="body2" fontSize="0.85rem">
      //       {params.row.id || "--"}
      //     </Typography>
      //   ),
      // },
      {
        field: "name",
        headerName: t("city.CityName"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.city_name || "--"}</Typography>
        ),
      },
      {
        field: "tier",
        headerName: t("city.CityCategory"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.tier || "--"}</Typography>
        ),
      },
            {
        field: "state",
        headerName: t("city.StateName"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.tier || "--"}</Typography>
        ),
      },
    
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
                onClick={() => onEdit(params.row._index, params.row)}
                sx={{
                  color: theme.palette.primary.main,
                  "&:hover": { backgroundColor: theme.palette.primary.light + "20" },
                }}
              >
                <EditIcon sx={{ fontSize: 18 }} />
              </IconButton>

              <IconButton
                onClick={() => onDelete(params.row._index)}
                sx={{
                  color: theme.palette.error.main,
                  "&:hover": { backgroundColor: theme.palette.error.light + "20" },
                }}
             //   disabled={!!isOldestAdmin}
              >
                <DeleteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Stack>
          );
        },
      }
    ],
    [onEdit, onDelete, theme, t, cities]
  );

  return columns;
};