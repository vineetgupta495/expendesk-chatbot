import { useMemo } from "react";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { IconButton, Typography, useTheme } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { format } from "date-fns";

export interface DisplayExpenseData {
  id: string;
  expenseType: string;
  expenseTypeName?: string; // Add this optional field
  maxAmount: string;
  validFrom: string | null;
  validTo: string | null;
  _index: number;
  categories: { category: string; value: string }[];
  rule_id?: number | null;
  grade?: string;   // ✅ Add this
  tier?: string;    // ✅ Add this
}

interface UseExpenseColumnsProps {
  onEdit: (index: number, expense: DisplayExpenseData) => void;
  expenseTypeOptions: { label: string; value: string }[];
  gradeOptions: { label: string; value: string }[];
  tierOptions: { label: string; value: string }[];
  t: any;
}

export const useExpenseColumns = ({ onEdit, expenseTypeOptions,gradeOptions,tierOptions, t }: UseExpenseColumnsProps) => {
  const theme = useTheme();

  const columns: GridColDef<DisplayExpenseData>[] = useMemo(
    () => [
      {
        field: "expenseType",
        headerName: t("privacyPolicy.expenseType"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => {
          // First try to use expenseTypeName from API, then fallback to options
          const displayName = params.row.expenseTypeName || 
            expenseTypeOptions.find((opt) => opt.value === params.row.expenseType)?.label || 
            "-";
          
          return (
            <Typography variant="body1" fontWeight={200} fontSize="0.8rem">
              {displayName}
            </Typography>
          );
        },
      },
      {
        field: "maxAmount",
        headerName: t("privacyPolicy.maxAmount"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params: GridRenderCellParams<DisplayExpenseData>) => (
          <Typography variant="body2" fontWeight={500} fontSize="0.8rem">
            {params.row.maxAmount}
          </Typography>
        ),
      },
      {
        field: "validFrom",
        headerName: t("privacyPolicy.ValidFrom"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params: GridRenderCellParams<DisplayExpenseData>) => (
          <Typography fontSize="0.8rem">
            {params.row.validFrom ? format(params.row.validFrom, "dd-MM-yyyy") : "--"}
          </Typography>
        ),
      },
      {
        field: "validTo",
        headerName: t("privacyPolicy.ValidTo"),
        flex: 1,
        headerAlign: "left",
        align: "left",
        renderCell: (params: GridRenderCellParams<DisplayExpenseData>) => (
          <Typography fontSize="0.8rem">
            {params.row.validTo ? format(params.row.validTo, "dd-MM-yyyy") : "--"}
          </Typography>
        ),
      },
{
  field: "grade",
  headerName: t("privacyPolicy.Grade"),
  flex: 1,
  headerAlign: "left",
  align: "left",
  renderCell: (params) => {
    // Find the category entry where category === "1" (factor_id for grade)
    const gradeCategory = params.row.categories?.find(c => c.category === "1");
    const gradeValueId = gradeCategory?.value;

    let displayGrade = "All";
    if (gradeValueId && gradeValueId !== "-1") {
      const matched = gradeOptions.find(
        g => String(g.value) === String(gradeValueId)
      );
      displayGrade = matched?.label ?? gradeValueId;
    }

    return (
      <Typography variant="body1" fontWeight={200} fontSize="0.8rem">
        {displayGrade}
      </Typography>
    );
  },
},
{
  field: "tier",
  headerName: t("privacyPolicy.Tier"),
  flex: 1,
  headerAlign: "left",
  align: "left",
  renderCell: (params) => {
    // Find the category entry where category === "2" (factor_id for tier)
    const tierCategory = params.row.categories?.find(c => c.category === "2");
    const tierValueId = tierCategory?.value;

    let displayTier = "All";
    if (tierValueId && tierValueId !== "-1") {
      const matched = tierOptions.find(
        t => String(t.value) === String(tierValueId)
      );
      displayTier = matched?.label ?? tierValueId;
    }

    return (
      <Typography variant="body1" fontWeight={200} fontSize="0.8rem">
        {displayTier}
      </Typography>
    );
  },
},
      {
        field: "actions",
        headerName: t("privacyPolicy.Edit"),
        flex: 0.5,
        headerAlign: "left",
        align: "left",
        sortable: false,
        renderCell: (params: GridRenderCellParams<DisplayExpenseData>) => (
          <IconButton
            onClick={() => {
              const index = params.row._index;
              onEdit(index, params.row);
            }}
            sx={{
              color: theme.palette.primary.main,
              "&:hover": {
                backgroundColor: theme.palette.primary.light + "20"
              },
            }}
          >
            <EditIcon sx={{ fontSize: 18 }} />
          </IconButton>
        ),
      },
    ],
    [onEdit, theme, expenseTypeOptions,gradeOptions,tierOptions, t]
  );

  return columns;
};