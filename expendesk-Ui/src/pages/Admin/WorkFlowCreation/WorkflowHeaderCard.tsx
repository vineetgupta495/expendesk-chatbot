import React from "react";
import { Card, CardContent, Stack, Typography, Chip, Grid } from "@mui/material";
import CustomTextInputField from "../../../components/InputFields/InputTextField";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import { useTranslation } from "react-i18next";
import { Checkbox, FormControlLabel } from "@mui/material";


interface WorkflowHeaderCardProps {
  editIndex: number | null;
  completedSteps: number;
  totalSteps: number;
  formData: {
    workflowName: string;
    // grade: string;
    routeThroughFinance?: string;
  };
  // gradeOptions: { label: string; value: string }[];
  handleChange: (field: string, value: any) => void;
}

const WorkflowHeaderCard: React.FC<WorkflowHeaderCardProps> = ({
  editIndex,
  completedSteps,
  totalSteps,
  formData,
  // gradeOptions,
  handleChange,
}) => {
  const { t } = useTranslation();

  console.log("formData",formData)
  return (
    <Card
      elevation={0}
      sx={{
        mb: 1,
        background: "linear-gradient(135deg, #1976d208, #42a5f505)",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <CardContent sx={{ pb: "10px !important" }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography variant="subtitle1" fontWeight={600} color="primary">
            {editIndex !== null ? t("WorkflowCreation.EditWorkflow") : t("WorkflowCreation.CreateNewWorkflow")}
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <CustomTextInputField
              label={t("WorkflowCreation.WorkflowName")}
              name="workflowName"
              value={formData.workflowName}
              onChange={(e) => handleChange("workflowName", e.target.value)}
              validateOnTouch
              inputPadding="8.5px"
              placeholder="Enter workflow name"
              fullWidth
            />
          </Grid>
          {/* <Grid item xs={12} md={4}>
            <CustomDropdown
              label={t("WorkflowCreation.Grade")}
              name="grade"
              options={gradeOptions}
              value={formData.grade}
              onChange={(e) => handleChange("grade", e.target.value)}
              inputPadding="8.5px"
              fullWidth
              placeholder="Select grade level"
            />
          </Grid> */}
          <Grid item xs={12} md={4}>
            <FormControlLabel
              sx={{ mb: { xs: 0, md: 3 } }}
              control={
                <Checkbox
                  checked={formData.routeThroughFinance === "Y"}
                  onChange={(e) =>
                    handleChange(
                      "routeThroughFinance",
                      e.target.checked ? "Y" : "N"
                    )
                  }
                  color="primary"
                />
              }
              label={
                t("WorkflowCreation.RouteThroughFinance") ||
                "Route through finance"
              }
            />
          </Grid>

        </Grid>
      </CardContent>
    </Card>
  );
};

export default WorkflowHeaderCard;
