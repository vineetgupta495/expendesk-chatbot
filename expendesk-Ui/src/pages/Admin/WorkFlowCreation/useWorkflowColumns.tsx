// useWorkflowColumns.ts
import React, { useMemo } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { Box, Chip, IconButton, Stack, Tooltip, Typography, useTheme } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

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

interface UseWorkflowColumnsProps {
  onEdit: (index: number, workflow: DisplayWorkflowData) => void;
  onDelete: (index: number) => void;
  roleOptions: { label: string; value: string }[];
  workflows: DisplayWorkflowData[];
  t?: any;
}

export const useWorkflowColumns = ({
  onEdit,
  onDelete,
  roleOptions,
  t = (key: string) => key,
}: UseWorkflowColumnsProps) => {
  const theme = useTheme();

  const getLabel = (options: { label: string; value: string }[], value?: string | number) => {
    const found = options.find((opt) => opt.value.toString() === String(value));
    return found?.label || "--";
  };

  const columns: GridColDef<DisplayWorkflowData>[] = useMemo(
    () => [
      {
        field: "workflowName",
        headerName: t("WorkflowCreation.WorkflowName"),
        flex: 1,
        minWidth: 140,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <Typography fontSize="0.85rem">{params.row.workflowName || "--"}</Typography>
        ),
      },

      {
        field: "steps",
        headerName: "Bill Approval Path",
        flex: 4,
        minWidth: 420,
        headerAlign: "left",
        align: "left",
        sortable: false,
        renderCell: (params) => {
          const steps = params.row.steps;

          if (!steps || steps.length === 0) {
            return (
              <Typography fontSize="0.75rem" color="text.secondary">
                --
              </Typography>
            );
          }

          return (
            <Stack
              direction="row"
              spacing={0.5}
              alignItems="center"
              sx={{ py: 0.8, overflowX: "auto", width: "100%", flexWrap: "nowrap" }}
            >
              {steps.map((s, i) => {
                const primaryLabel = getLabel(roleOptions, s.role);
                const escalationLabel = s.escalationApproverRole
                  ? getLabel(roleOptions, s.escalationApproverRole)
                  : null;
                const hasDays = !!s.escalationDays && s.escalationDays !== "0";

                return (
                  <React.Fragment key={i}>
                    {/* Step Card */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: "10px",
                        border: "1px solid #80deea",
                        overflow: "hidden",
                        minWidth: 160,
                        flexShrink: 0,
                        backgroundColor: "#fff",
                      }}
                    >
                      {/* Step header bar */}
                      <Box
                        sx={{
                          backgroundColor: "#e0f7fa",
                          px: 1,
                          py: 0.3,
                          borderBottom: "1px solid #b2ebf2",
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.58rem",
                            fontWeight: 700,
                            color: "#00838f",
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          Step {i + 1}
                        </Typography>
                      </Box>

                      {/* Card body */}
                      <Box sx={{ display: "flex", flexDirection: "column" }}>

                        {/* Primary Designation row */}
                        <Box sx={{ px: 1, py: 0.6, display: "flex", flexDirection: "column", gap: 0.2 }}>
                          <Typography
                            sx={{ fontSize: "0.55rem", fontWeight: 700, color: "#607d8b", textTransform: "uppercase", letterSpacing: "0.05em" }}
                          >
                            Primary
                          </Typography>
                          <Tooltip title={primaryLabel} placement="top">
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                              <PersonOutlineIcon sx={{ fontSize: "0.8rem", color: "#00695c", flexShrink: 0 }} />
                              <Typography
                                sx={{
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  color: "#004d61",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  maxWidth: 140,
                                }}
                              >
                                {primaryLabel}
                              </Typography>
                            </Box>
                          </Tooltip>
                        </Box>

                        {/* Escalation section — only rendered if data exists */}
                        {(escalationLabel || hasDays) && (
                          <Box
                            sx={{
                              borderTop: "1px solid #ffe0b2",
                              backgroundColor: "#fff8f0",
                              px: 1,
                              py: 0.5,
                              display: "flex",
                              flexDirection: "column",
                              gap: 0.2,
                            }}
                          >
                            {/* Escalation label row with days badge */}
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
                                <AccessTimeIcon sx={{ fontSize: "0.65rem", color: "#e65100" }} />
                                <Typography
                                  sx={{ fontSize: "0.55rem", fontWeight: 700, color: "#e65100", textTransform: "uppercase", letterSpacing: "0.05em" }}
                                >
                                  Escalation
                                </Typography>
                              </Box>
                              {hasDays && (
                                <Chip
                                  label={`after ${s.escalationDays} days`}
                                  size="small"
                                  sx={{
                                    height: 14,
                                    fontSize: "0.55rem",
                                    fontWeight: 600,
                                    backgroundColor: "#ffe0b2",
                                    color: "#bf360c",
                                    border: "1px solid #ffb74d",
                                    "& .MuiChip-label": { px: 0.6 },
                                  }}
                                />
                              )}
                            </Box>
                            {/* Escalation role name */}
                            <Tooltip title={escalationLabel || ""} placement="bottom">
                              <Typography
                                sx={{
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                  color: "#bf360c",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  maxWidth: 140,
                                }}
                              >
                                {escalationLabel || "—"}
                              </Typography>
                            </Tooltip>
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {/* Arrow connector */}
                    {i < steps.length - 1 && (
                      <ArrowForwardIcon sx={{ fontSize: "1rem", color: "#90a4ae", flexShrink: 0 }} />
                    )}
                  </React.Fragment>
                );
              })}
            </Stack>
          );
        },
      },

      {
        field: "actions",
        headerName: t("WorkflowCreation.Actions"),
        flex: 0.6,
        minWidth: 90,
        headerAlign: "left",
        align: "left",
        sortable: false,
        renderCell: (params) => (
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
            >
              <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [onEdit, onDelete, theme, roleOptions, t]
  );

  return columns;
};