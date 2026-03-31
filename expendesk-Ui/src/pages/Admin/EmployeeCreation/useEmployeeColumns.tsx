import { useMemo } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { IconButton, Stack, Typography, useTheme } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";


export interface DisplayEmployeeData {
  id: string | number;
  employee_id?: number;
  employee_name: string;
  employee_code: string;
  email_id: string;
  city_id: string;
  city_name?: string;  // NEW: Direct name from API
  grade_id: string;
  grade_name?: string;  // NEW: Direct name from API
  designation_id: string;
  designation_name?: string;  // NEW: Direct name from API
  department_id: string;
  department_name?: string;  // NEW: Direct name from API
  created_on?: string;
  roles?: Array<{
    role_id: number;
    role_name: string;
    role_description?: string
  }>;
  role_ids?: (string | number)[];
  _index: number;
}

interface UseEmployeeColumnsProps {
  onEdit: (index: number, employee: DisplayEmployeeData) => void;
  onDelete: (index: number) => void;
  gradeOptions?: { label: string; value: string }[];
  designationOptions?: { label: string; value: string }[];
  departmentOptions?: { label: string; value: string }[];
  roleOption?: { label: string; value: string }[];
  cityOptions?: { label: string; value: string }[];
  employees?: any;
  t?: any;
}


const DEFAULT_EMPTY_OPTIONS: { label: string; value: string }[] = [];

export const useEmployeeColumns = ({
  onEdit,
  onDelete,
  gradeOptions = DEFAULT_EMPTY_OPTIONS,
  designationOptions = DEFAULT_EMPTY_OPTIONS,
  departmentOptions = DEFAULT_EMPTY_OPTIONS,
  roleOption = DEFAULT_EMPTY_OPTIONS,
  cityOptions = DEFAULT_EMPTY_OPTIONS,
  t = (key: string) => key,
  employees
}: UseEmployeeColumnsProps) => {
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

  const columns: GridColDef<DisplayEmployeeData>[] = useMemo(
    () => [
      {
        field: "employee_name",
        headerName: t("employeeCreation.employeeName"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography variant="body2" fontSize="0.85rem">
            {params.row.employee_name || "--"}
          </Typography>
        ),
      },
      {
        field: "employee_code",
        headerName: t("employeeCreation.employeeCode"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.employee_code || "--"}</Typography>
        ),
      },
      {
        field: "email_id",
        headerName: t("employeeCreation.email"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.email_id || "--"}</Typography>
        ),
      },
      {
        field: "city_id",
        headerName: t("employeeCreation.city"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">
            {getLabel(params.row.city_name, cityOptions, params.row.city_id)}
          </Typography>
        ),
      },
      {
        field: "grade_id",
        headerName: t("employeeCreation.grade"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">
            {getLabel(params.row.grade_name, gradeOptions, params.row.grade_id)}
          </Typography>
        ),
      },
      {
        field: "designation_id",
        headerName: t("employeeCreation.designation"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">
            {getLabel(params.row.designation_name, designationOptions, params.row.designation_id)}
          </Typography>
        ),
      },
      {
        field: "department_id",
        headerName: t("employeeCreation.department"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">
            {getLabel(params.row.department_name, departmentOptions, params.row.department_id)}
          </Typography>
        ),
      },
      {
        field: "roles",
        headerName: t("employeeCreation.roles"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => {
          let roleNames: string[] = [];

          // Priority 1: Use roles array with role_name (direct from API)
          if (params.row.roles && Array.isArray(params.row.roles) && params.row.roles.length > 0) {
            roleNames = params.row.roles
              .map((role) => role?.role_name || "")
              .filter((name) => name !== "");
          } 
          // Priority 2: Map role_ids using roleOption (when master data is loaded)
          else if (params.row.role_ids && Array.isArray(params.row.role_ids) && params.row.role_ids.length > 0) {
            roleNames = params.row.role_ids
              .map((roleId) => getLabel(undefined, roleOption, roleId))
              .filter((name) => name !== "--");
          }

          return (
            <Typography fontSize="0.85rem">
              {roleNames.length > 0 ? roleNames.join(", ") : "--"}
            </Typography>
          );
        },
      },
      {
        field: "actions",
        headerName: t("employeeCreation.actions"),
        flex: 0.6,
        headerAlign: "left",
        align: "left",
        sortable: false,
        renderCell: (params) => {
          const adminEmployees = employees.filter(
            (emp: { roles: any[]; created_on: any; }) => 
              emp.roles?.some((role) => role.role_name === "Admin Role") && emp.created_on
          );

          const oldestAdminCreatedOn = adminEmployees.length
            ? new Date(Math.min(...adminEmployees.map((emp: { created_on: string | number | Date; }) => new Date(emp.created_on))))
            : null;

          const isOldestAdmin =
            params.row.roles?.some((role) => role.role_name === "Admin Role") &&
            params.row.created_on &&
            new Date(params.row.created_on).getTime() === oldestAdminCreatedOn?.getTime();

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
                disabled={!!isOldestAdmin}
              >
                <DeleteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Stack>
          );
        },
      }
    ],
    [onEdit, onDelete, theme, gradeOptions, designationOptions, departmentOptions, roleOption, cityOptions, t, employees]
  );

  return columns;
};