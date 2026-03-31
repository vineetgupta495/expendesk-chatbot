import React, { useMemo, useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { useExpenseColumns, DisplayExpenseData } from "./useExpenseColumns";
import { useTranslation } from "react-i18next";
import { UtilityCard } from "../../../components/utilityCard";

interface OptionType {
  label: string;
  value: string;
}

interface ExpenseTypeCardProps {
  expenseTypes: DisplayExpenseData[];
  onAdd: () => void;
  bulkUploadEligibility: () => void;
  downloadEligibilityTemplate: () => void;
  onEdit?: (index: number, expense: DisplayExpenseData) => void;
  expenseTypeOptions: OptionType[];
  gradeOptions: OptionType[];
  tierOptions: OptionType[];
}

export const ExpenseTypeCard: React.FC<ExpenseTypeCardProps> = ({
  expenseTypes,
  onAdd,
  bulkUploadEligibility,
  downloadEligibilityTemplate,
  onEdit,
  expenseTypeOptions,
  gradeOptions,
  tierOptions
}) => {
  const { t } = useTranslation();
  const columns = useExpenseColumns({
    onEdit: onEdit!,
    expenseTypeOptions,
    gradeOptions,
    tierOptions,
    t,
  });

  const [latestBatchIds, setLatestBatchIds] = useState<Set<string | number>>(new Set());
  const [pinnedOrder, setPinnedOrder] = useState<(string | number)[]>([]);

  const prevIdsRef = useRef<Set<string | number>>(new Set());

  useEffect(() => {
    const currentIds = new Set(expenseTypes.map((e) => e.id));
    const addedIds = [...currentIds].filter((id) => !prevIdsRef.current.has(id));

    if (addedIds.length > 0 && prevIdsRef.current.size > 0) {
      setLatestBatchIds(new Set(addedIds));
      setPinnedOrder((prev) => {
        const addedSet = new Set(addedIds.map(String));
        const existingWithoutNew = prev.filter((id) => !addedSet.has(String(id)));
        return [...addedIds, ...existingWithoutNew];
      });
    }

    prevIdsRef.current = currentIds;
  }, [expenseTypes]);


  const rows = useMemo(() => {
    const mapped = [...expenseTypes].map((exp) => ({ ...exp, id: exp.id }));

    if (pinnedOrder.length === 0) {
      return mapped;
    }

    const pinnedSet = new Set(pinnedOrder);

    const pinnedRows = pinnedOrder
      .map((id) => mapped.find((r) => r.id === id))
      .filter(Boolean) as typeof mapped;

    const unpinnedRows = mapped.filter((r) => !pinnedSet.has(r.id));
    return [...pinnedRows, ...unpinnedRows];
  }, [expenseTypes, pinnedOrder]);


  return (
    <Box>
      <style>{`
        @keyframes slideInGlow {
          0% {
            transform: translateX(-100%);
            opacity: 0;
            box-shadow: inset 4px 0 0 #f59e0b;
            background-color: #fffde7;
          }
          30% {
            transform: translateX(0%);
            opacity: 1;
            box-shadow: inset 4px 0 0 #f59e0b, 0 2px 16px rgba(245,158,11,0.35);
            background-color: #fff8e1;
          }
          100% {
            transform: translateX(0%);
            opacity: 1;
            box-shadow: inset 4px 0 0 #f59e0b;
            background-color: #fffbeb;
          }
        }

        /* Latest batch — amber highlight + slide-in */
        .new-row-latest {
          animation: slideInGlow 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          overflow: hidden;
        }

        .new-row-latest .MuiDataGrid-cell:first-child::before {
          content: "NEW";
          display: inline-flex;
          align-items: center;
          background: #f59e0b;
          color: #fff;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.5px;
          padding: 1px 5px;
          border-radius: 4px;
          margin-right: 6px;
          vertical-align: middle;
          line-height: 1.6;
        }

        .new-row-latest .MuiDataGrid-cell {
          border-bottom: 1px solid rgba(245,158,11,0.15) !important;
        }

        .new-row-latest:hover {
          background-color: #fff3cd !important;
        }

        /* Older pinned rows — subtle left border only */
        .new-row-pinned {
          box-shadow: inset 3px 0 0 #cbd5e1;
        }

        .new-row-pinned .MuiDataGrid-cell:first-child::before {
          content: "•";
          color: #94a3b8;
          font-size: 14px;
          font-weight: 700;
          margin-right: 6px;
          vertical-align: middle;
        }

        .new-row-pinned:hover {
          background-color: #f8fafc !important;
        }
      `}</style>

      <UtilityCard
        items={expenseTypes}
        onAdd={onAdd}
        onBulkUpload={bulkUploadEligibility}
        onDownloadTemplate={downloadEligibilityTemplate}
        buttonLabel={t("privacyPolicy.title1")}
        emptyMessage="No Eligibility Policy added yet"
        EmptyIcon={FolderOpenIcon}
        renderItem={() => (
          <DataGridTable
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            pageSize={5}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            getRowClassName={(params) => {
              if (latestBatchIds.has(params.id)) return "new-row-latest";
              if (new Set(pinnedOrder).has(params.id)) return "new-row-pinned";
              return "";
            }}
            sx={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#f1f5f9",
                fontWeight: "bold",
                fontSize: "0.9rem",
                color: "#004d61",
                borderBottom: "1px solid #ddd",
              },
              "& .MuiDataGrid-cell": {
                fontSize: "0.85rem",
                color: "#333",
                borderBottom: "1px solid #f0f0f0",
              },
              "& .MuiDataGrid-row": {
                "&:hover": {
                  backgroundColor: "#f9fafb",
                },
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "1px solid #ddd",
                backgroundColor: "#fafafa",
                fontSize: "0.8rem",
              },
              "& .MuiTablePagination-root": {
                fontSize: "0.8rem",
              },
            }}
          />
        )}
      />
    </Box>
  );
};