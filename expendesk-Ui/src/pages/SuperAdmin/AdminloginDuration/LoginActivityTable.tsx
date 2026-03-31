import React from "react";
import { Box, useTheme } from "@mui/material";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { LoginActivity } from "./TenantLoginDurationList";
import { GridColDef } from "@mui/x-data-grid";

interface LoginActivityTableProps {
  data: LoginActivity[];
}

const LoginActivityTable: React.FC<LoginActivityTableProps> = ({ data }) => {
  const theme = useTheme();

  const formatDateTime = (value: string) => {
    if (!value) return "-";

    const date = new Date(value);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  };

  const renderValue = (params: any) => {
    if (params.row.type === "header") {
      return (
        <span style={{ fontWeight: 700, color: theme.palette.primary.main }}>
          {params.value}
        </span>
      );
    }

    if (params.row.type === "total") {
      return (
        <span style={{ fontWeight: 700 }}>
          {params.value}
        </span>
      );
    }

    return <span>{params.value || "-"}</span>;
  };

  const columns: GridColDef[] = [
    {
      field: "tenantCode",
      headerName: "Tenant Code",
      width: 180,
      renderCell: renderValue,
    },
    {
      field: "userName",
      headerName: "User Name",
      width: 180,
      renderCell: renderValue,
    },
    {
      field: "email",
      headerName: "Email",
      width: 220,
      renderCell: renderValue,
    },
    {
      field: "loginTime",
      headerName: "Login Time",
      width: 200,
      renderCell: (params: any) => (
        <span>{formatDateTime(params.value)}</span>
      ),
    },
    {
      field: "logoutTime",
      headerName: "Logout Time",
      width: 200,
      renderCell: (params: any) => (
        <span>{formatDateTime(params.value)}</span>
      ),
    },
    {
      field: "duration",
      headerName: "Duration (HH - MM - SS)",
      width: 200,
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <span style={{ fontWeight: 500 }}>
          {params.value || "00:00:00"}
        </span>
      ),
    },
  ];

  const getRowId = (row: LoginActivity) =>
    row.id ?? `${row.loginTime}-${row.userName}`;

  return (
    <Box
      sx={{
        "& .MuiDataGrid-root": {
          border: "none",
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          backgroundColor: theme.palette.background.paper,

          "& .MuiDataGrid-columnHeaders": {
            background: `linear-gradient(100deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
            borderBottom: `2px solid ${theme.palette.primary.main}30`,
          },

          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            fontSize: "0.75rem",
            color: theme.palette.primary.dark,
          },

          "& .MuiDataGrid-row": {
            "&:hover": {
              backgroundColor: "#f9f9f9",
            },
          },
        },
      }}
    >
      <DataGridTable
        rows={data}
        columns={columns}
        getRowId={getRowId}
        checkboxSelection={false}
        disableRowSelectionOnClick
        pagination={true}
        pageSize={10}
        pageSizeOptions={[10, 25, 50]}
        rowHeight={60}
      />
    </Box>
  );
};

export default LoginActivityTable;