import React from "react";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

interface WorkflowToggleButtonProps {
  showWorkflowManager: boolean;
  disabled: boolean;
  onClick: () => void;
  t: (key: string) => string;
}

const WorkflowToggleButton: React.FC<WorkflowToggleButtonProps> = ({
  showWorkflowManager,
  disabled,
  onClick,
  t,
}) => {
  return (
    <Button
      variant="contained"
      startIcon={<AddIcon sx={{ fontSize: 18 }} />}
      color="primary"
      onClick={onClick}
      disabled={disabled}
      sx={(theme) => ({
        minWidth: 150,
        height: 36,
        borderRadius: 1.5,
        textTransform: "none",
        fontSize: "0.85rem",
        fontWeight: 600,
        letterSpacing: 0.3,
        px: 2.5,
        backgroundColor: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        boxShadow: theme.shadows[3],
        transition: "all 0.25s ease",
        "&:hover": {
          backgroundColor: theme.palette.primary.dark,
          transform: "translateY(-1px)",
          boxShadow: theme.shadows[6],
        },
        "&:disabled": {
          backgroundColor: theme.palette.action.disabledBackground,
          color: theme.palette.action.disabled,
          boxShadow: "none",
        },
      })}
    >
      {showWorkflowManager ? t("employeeCreation.Hide") : t("employeeCreation.Add")}{" "}
      {t("employeeCreation.Workflow")}
    </Button>
  );
};

export default WorkflowToggleButton;