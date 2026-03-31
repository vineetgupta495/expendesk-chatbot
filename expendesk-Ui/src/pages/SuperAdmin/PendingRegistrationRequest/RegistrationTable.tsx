import React from "react";
import { CircularProgress } from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { PendingRegistration } from "../../../intefaces/PendingRegistration";
import RegistrationActionButtons from "./RegistrationActionButtons";
import EmptyRegistrationState from "./EmptyRegistrationState";
import { useTranslation } from "react-i18next";

interface RegistrationTableProps {
  rows: PendingRegistration[];
  loading: boolean;
  onView: (row: PendingRegistration) => void;
  onApprove: (row: PendingRegistration) => void;
  onReject: (row: PendingRegistration) => void;
  onEdit: (row: PendingRegistration) => void;
  onStop: (row: PendingRegistration) => void;
  onSuspend: (row: PendingRegistration) => void;
  tabValue: number;
  trialStatus: string;
}

const RegistrationTable: React.FC<RegistrationTableProps> = ({
  rows,
  loading,
  onView,
  onApprove,
  onReject,
  onEdit,
  onStop,
  onSuspend,
  tabValue,
  trialStatus
}) => {
  const { t } = useTranslation();

  const columns: GridColDef<PendingRegistration>[] = [
    {
      field: "client_name",
      headerName: t("pendingRegistration.companyName"),
      width: 200,
    },
    {
      field: "email_id",
      headerName: t("pendingRegistration.companyEmail"),
      width: 200,
    },
    {
      field: "contact_person_name",
      headerName: t("pendingRegistration.contactPerson"),
      width: 180,
    },
    {
      field: "contact_person_email_id",
      headerName: t("pendingRegistration.contactEmail"),
      width: 220,
    },
    {
      field: "city_name",
      headerName: t("pendingRegistration.city"),
      width: 100,
    },
    {
      field: "created_on",
      headerName: "Registered On",
      width: 140,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const value = params.row.created_on;

        if (!value) return "-";

        const date = new Date(value);

        const day = ("0" + date.getDate()).slice(-2);
        const month = ("0" + (date.getMonth() + 1)).slice(-2);
        const year = date.getFullYear().toString().slice(-2);

        return `${day}-${month}-${year}`;
      },
    },
    {
      field: "actions",
      headerName: t("pendingRegistration.actions"),
      width: 220,
      sortable: false,
      renderCell: (params) => (
        <RegistrationActionButtons
          row={params.row}
          tabValue={tabValue}
          trialStatus={trialStatus}
          onView={onView}
          onApprove={onApprove}
          onReject={onReject}
          onEdit={onEdit}
          onStop={onStop}
          onSuspend={onSuspend} // ✅ new
        />
      ),
    },
  ];

  if (loading) {
    return <CircularProgress />;
  }

  if (rows.length === 0) {

    let message = "No Pending Registration Request Found";

    if (tabValue === 1) {
      if (trialStatus === "A") {
        message = "No Approved Trial Registration Found";
      } else if (trialStatus === "S") {
        message = "No Suspended Trial Registration Found";
      } else if (trialStatus === "E") {
        message = "No Expired Trial Registration Found";
      } else {
        message = "No Pending Trial Registration Request Found";
      }
    }

    return <EmptyRegistrationState message={message} />;
  }

  return (
    <DataGridTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.client_id}
      disableRowSelectionOnClick
      pageSize={10}
      pageSizeOptions={[20]}
    />
  );
};

export default RegistrationTable;