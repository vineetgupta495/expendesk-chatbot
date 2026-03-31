import { GridColDef } from "@mui/x-data-grid";
import { IconButton, Tooltip, Button } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalBarIcon from "@mui/icons-material/LocalBar";
import ReplyIcon from "@mui/icons-material/Reply"; // Or use UndoIcon from "@mui/icons-material/Undo"
import { Theme } from "@mui/material/styles";

export const getVoucherTableColumns = (
  t:any,
  theme: Theme,
  handleViewClick: (row: any) => void,
  handleRevertQuery: (row: any) => void

): GridColDef[] => {
  return [
    { field: "voucher_id", headerName: t("VoucherQuerDialog.table.VoucherID"), width: 120 },
    { field: "invoice_no", headerName: t("VoucherQuerDialog.table.InvoiceNo"), width: 120 },
    { field: "voucher_date", headerName: t("VoucherQuerDialog.table.VoucherDate"), width: 130 },
    { field: "query_on", headerName: t("VoucherQuerDialog.table.QueryOn"), width: 130 },
    { field: "invoice_type", headerName: t("VoucherQuerDialog.table.Type"), width: 120 },
    { field: "trip_name", headerName:  t("VoucherQuerDialog.table.Trip"), flex: 1 },
    { field: "query_by", headerName:  t("VoucherQuerDialog.table.QueryBy"), width: 150 },
    {
      field: "has_liquor",
      headerName: t("VoucherQuerDialog.table.LiquorFound"),
      width: 80,
      align: "center",
      headerAlign: "center",
      sortable: false,
      renderCell: (params) =>
        params.value ? (
          <Tooltip title={t("VoucherQuerDialog.table.IncludesLiquorItem(s)")}>
            <LocalBarIcon sx={{ color: theme.palette.error.main }} />
          </Tooltip>
        ) : (
          "-"
        ),
    },
   {
      field: "action",
      headerName: t("VoucherQuerDialog.table.Action"),
      width: 120,
      sortable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const isParent = params.row.is_parent;
        const currentTaskStatus = params.row.current_task_status;
        
        // Show revert button only if isParent is true AND current_task_status is NOT "C"
        const shouldShowRevert = isParent && currentTaskStatus !== "C";
        
        return shouldShowRevert ? (
          <Tooltip title={t("VoucherQuerDialog.table.RevertQuery")}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ReplyIcon />}
              onClick={() => handleRevertQuery(params.row)}
              sx={{
                fontSize: "0.75rem",
                minWidth: "auto",
                padding: "4px 8px",
                borderColor: theme.palette.warning.main,
                color: theme.palette.warning.main,
              }}
            >
             {t("VoucherQuerDialog.table.Revert")}
            </Button>
          </Tooltip>
        ) : (
          <Tooltip title={t("VoucherQuerDialog.table.ViewDetails")}>
            <IconButton onClick={() => handleViewClick(params.row)} size="small">
              <VisibilityIcon sx={{ color: theme.palette.primary.main }} />
            </IconButton>
          </Tooltip>
        );
      },
    },
  ];
};
