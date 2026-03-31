import { GridColDef } from "@mui/x-data-grid";
import { IconButton, Stack, Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { theme } from "../../../theme";

export const getTierColumns = (
  onEdit: (row: any) => void,
  onAddCity: (row: any) => void,
  onDelete: (row: any) => void,
): GridColDef[] => [
  {
    field: "tier",
    headerName: "Tier Name",
    flex: 1,
  },
  {
    field: "actions",
    headerName: "Actions",
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Stack direction="row" spacing={1}>
        {/* Add City */}
        <Button
          size="small"
          variant="outlined"
          onClick={() => onAddCity(params.row)}
        >
          Add City
        </Button>

        {/* Edit */}
        <IconButton
          onClick={() => onEdit(params.row)}
          sx={{
            color: theme.palette.primary.main,
            "&:hover": { backgroundColor: theme.palette.primary.light + "20" },
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>

        {/* Delete */}
        <IconButton
          onClick={() => onDelete(params.row)}
          sx={{
            color: theme.palette.error.main,
            "&:hover": { backgroundColor: theme.palette.error.light + "20" },
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Stack>
    ),
  },
];
