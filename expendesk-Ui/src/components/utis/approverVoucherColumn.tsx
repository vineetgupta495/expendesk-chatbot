import { GridColDef } from "@mui/x-data-grid";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalBarIcon from "@mui/icons-material/LocalBar";
import { IconButton, Tooltip, Typography, Box } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import CustomTooltip from "../ToolTip/ToolTip";
import { approverStatusMap } from "../../config";
import UndoIcon from '@mui/icons-material/Undo';
import { formatAmount } from "./numberFormate";


type Props = {
  onViewVoucher: (row: any) => void;
  onViewException: (id: number) => void;
  onQueryVoucher: (row: any) => void;
  submitted_duplicate_voucher?: any[];
  onDuplicateIconClick: (data: { id: number }) => void;
  onLiquorIconClick: (row: any) => void;
  onRevokeQuery: (row: any) => void;
  t?: any
};


const getVoucherExpenseTableColumns = ({
  onViewVoucher,
  onLiquorIconClick,
  onQueryVoucher,
  onDuplicateIconClick,
  onRevokeQuery,
  t
}: Props): GridColDef[] => {

  return [

    {
      field: "voucher_amount",
      headerName: t("approverVoucherCloumn.voucherAmount"),
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const totalAmount = params.row.voucher_amount;
        return (
          <Box sx={{ width: "100%", textAlign: "right", pr: 1 }}>
            <div style={{ fontSize: '0.75rem', lineHeight: 1.2, fontWeight: 600 }}>
              {formatAmount(totalAmount)}
            </div>
          </Box>
        );
      },
    },

    {
      field: "claimed_amount", // Changed from "claimedAmount"
      headerName: t("approverVoucherCloumn.claimedAmount"),
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const claimedAmount = params.row.claimed_amount;
        return (
          <Box sx={{ width: "100%", textAlign: "right", pr: 1 }}>
            <div style={{ fontSize: '0.75rem', lineHeight: 1.2, fontWeight: 600 }}>
              {formatAmount(claimedAmount)}
            </div>
          </Box>
        );
      },
    },

    {
      field: "approved_amount",
      headerName: t("approverVoucherCloumn.approvedAmount"),
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const amount =
          params.row.approved_amount != null
            ? params.row.approved_amount
            : 0;

        return (
          <Box
            sx={{
              width: "100%",
              textAlign: "right",
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 0.5,
              pr: 1,
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
              {formatAmount(amount)}
            </div>
          </Box>
        );
      },
    },
    {
      field: "action_type",
      headerName: t("approverVoucherCloumn.status"),
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        params.row.action_type === "Q" ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
              {approverStatusMap[params.row.action_type] || params.row.action_type}
            </div>
            <CustomTooltip title="Revoke Query">
              <UndoIcon
                onClick={() => onRevokeQuery(params.row)}
              />
            </CustomTooltip>
          </div>
        ) : (
          <div style={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
            {approverStatusMap[params.row.action_type] || params.row.action_type}
          </div>
        )
      ),
    },
    {
      field: "query_by",
      headerName: t("approverVoucherCloumn.queryFrom"),
      width: 150,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const { action_type, query_by } = params.row;

        // Show value only if action_type is Q or B
        if (action_type === "B") {
          return (
            <Box sx={{ width: "100%", pr: 1 }}>
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {query_by || "-"}
              </div>
            </Box>
          );
        }

        // For other action types
        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 600 }}>-</div>
          </Box>
        );
      },
    },
    {
      field: "query_to",
      headerName: t("approverVoucherCloumn.queryTo"),
      width: 150,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const { action_type, query_to } = params.row;

        // Show value only if action_type is Q or B
        if (action_type === "Q") {
          return (
            <Box sx={{ width: "100%", pr: 1 }}>
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {query_to || "-"}
              </div>
            </Box>
          );
        }

        // For other action types
        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 600 }}>-</div>
          </Box>
        );
      },
    },

    {
      field: "approved_by", // This matches your data
      headerName: t("approverVoucherCloumn.approvedBy"),
      width: 150,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const { approved_by } = params.row;
        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div style={{ fontSize: '0.75rem', lineHeight: 1.2, fontWeight: 600 }}>
              {approved_by || "-"}
            </div>
          </Box>
        );
      },
    },
    {
      field: "next_approver",
      headerName: t("approverVoucherCloumn.waitingFor"),
      width: 170,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const { next_approver, approver_step_sequence } = params.row;

        // Prepare display text
        let displayText = " - ";
        if (next_approver) {
          displayText = `${next_approver} (Level - ${approver_step_sequence || "-"})`;
        }

        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
              }}
            >
              {displayText}
            </div>
          </Box>
        );
      },
    },
    {
      field: "liquorStatus",
      headerName: t("approverVoucherCloumn.liquor"),
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const row = params.row;
        const isLiquor = params.row.is_liquor;

        if (isLiquor) {
          return (
            <Tooltip title={t("approverVoucherCloumn.liquorTooltip")}>
              <IconButton
                size="small"
                onClick={() => onLiquorIconClick(row)}
              >
                <LocalBarIcon fontSize="small" color="error" />
              </IconButton>
            </Tooltip>
          );
        }

        return (
          <Typography variant="body2" color="text.secondary">
            -
          </Typography>
        );
      },
    },
    {
      field: "duplicateCheck",
      headerName: t("approverVoucherCloumn.duplicate"),
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const row = params.row;
        const isDuplicate = row.is_duplicate === true;

        if (isDuplicate) {
          return (
            <Tooltip title={t("approverVoucherCloumn.duplicateTooltip")}>
              <IconButton
                size="small"
                sx={{
                  color: "#d32f2f",
                  padding: "2px",
                  width: "24px",
                  height: "24px",
                  "&:hover": { color: "#b71c1c" },
                }}
                onClick={() => onDuplicateIconClick({ id: row.voucher_id })}
              >
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          );
        }
        return null;
      },
    },
    {
      field: "viewVoucher",
      headerName: "",
      sortable: false,
      filterable: false,
      width: 60,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        if (params.row.action_type === "A") return null;

        // 🔥 Row-level edited check only
        const isRowEdited = params.row?.different === true;

        return (
          <Tooltip title={t("approverVoucherCloumn.voucher")}>
            <IconButton
              size="small"
              sx={{
                padding: "2px",
                width: "24px",
                height: "24px",
              }}
              onClick={() => onViewVoucher(params.row)}
            >
              <VisibilityIcon
                fontSize="small"
                sx={{
                  color: isRowEdited ? "#d32f2f" : "#8C7ACE",
                  transition: "color 0.2s ease",
                }}
              />
            </IconButton>
          </Tooltip>
        );
      },
    },

    {
      field: "queryVoucher",
      headerName: "",
      sortable: false,
      filterable: false,
      width: 60,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        if (params.row.action_type === "A") return null;
        return (
          <Tooltip title={t("approverVoucherCloumn.queryVoucher")}>
            <IconButton
              size="small"
              color="secondary"
              onClick={() => onQueryVoucher(params.row)}
              sx={{
                transition: "box-shadow 0.2s ease",
                padding: "2px",
                width: "24px",
                height: "24px",
                "&:hover": {
                  boxShadow: 4,
                },
              }}
            >
              <QuestionAnswerIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      },
    },


  ];
};

export default getVoucherExpenseTableColumns;
