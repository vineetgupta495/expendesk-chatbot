import React, { useMemo } from "react";
import { Box } from "@mui/material";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import { useWorkflowColumns } from "./useWorkflowColumns";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { UtilityCard } from "../../../components/utilityCard";
import { useTranslation } from "react-i18next";

export interface DisplayWorkflowData {
  id: string | number;
  workflowName: string;
  steps: Array<{
    role: string;
    amountThreshold: string;
    escalationApproverRole?: string;
    escalationDays?: string;
  }>;
  _index: number;
}

interface WorkflowListCardProps {
  workflows: DisplayWorkflowData[];
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  roleOptions: { label: string; value: string }[];
  onAdd: () => void;
}

const WorkflowListCard: React.FC<WorkflowListCardProps> = ({
  workflows,
  onEdit,
  onDelete,
  roleOptions,
  onAdd,
}) => {
  const { t } = useTranslation();

  // Adapter: useWorkflowColumns expects (index, workflow) but parent only needs index
  const handleEdit = (index: number, _workflow: DisplayWorkflowData) => {
    onEdit(index);
  };

  const columns = useWorkflowColumns({
    onEdit: handleEdit,
    onDelete,
    roleOptions,
    workflows,
    t,
  });

  const rows = useMemo(
    () => workflows.map((wf) => ({ ...wf, id: wf.id })),
    [workflows]
  );

  return (
    <Box>
      <UtilityCard
        items={workflows}
        onAdd={onAdd}
        buttonLabel={t("WorkflowCreation.AddWorkflow")}
        emptyMessage={t("WorkflowCreation.Noworkflowsaddedyet")}
        EmptyIcon={AssignmentIcon}
        renderItem={() => (
          <DataGridTable
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            pageSize={5}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            // ✅ Allow rows to grow to fit step card content
            getRowHeight={() => "auto"}
            getEstimatedRowHeight={() => 90}
            sx={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              // ✅ Required for auto row height to render correctly
              "& .MuiDataGrid-cell": {
                fontSize: "0.85rem",
                color: "#333",
                borderBottom: "1px solid #f0f0f0",
                // Allow cell to grow with content
                alignItems: "center",
                py: "6px",
              },
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#f1f5f9",
                fontWeight: "bold",
                fontSize: "0.9rem",
                color: "#004d61",
                borderBottom: "1px solid #ddd",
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

export default WorkflowListCard;