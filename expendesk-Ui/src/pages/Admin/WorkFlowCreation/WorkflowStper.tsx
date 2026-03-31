import React from "react";
import { Grid, Paper, Typography, Divider, Box, Stepper, Step, StepLabel, StepContent } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { useTranslation } from "react-i18next";

interface StepData {
  role: string;
  amountThreshold: string;
    escalationApproverRole: string;
  escalationDays: string;
}

interface WorkflowOverviewProps {
  steps: StepData[];
  getRoleLabel: (role: string) => string;
}

const WorkflowSteper: React.FC<WorkflowOverviewProps> = ({ steps, getRoleLabel }) => {
  const { t } = useTranslation();
  return (
    <Grid item xs={12} lg={4}>
      <Paper
        elevation={0}
        sx={{
          p: 2,
          backgroundColor: "grey.50",
          borderRadius: 2,
          border: "1px solid",
          borderColor: "grey.200",
          minHeight: "100px",
        }}
      >
        <Typography variant="subtitle2" fontWeight={600} gutterBottom color="text.primary">
         {t("WorkflowCreation.WorkflowOverview")}
        </Typography>
        <Divider sx={{ mb: 1 }} />

        {steps.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography variant="body2" color="text.secondary">
              No steps configured yet
            </Typography>
          </Box>
        ) : (
          <Stepper orientation="vertical" sx={{ "& .MuiStepConnector-root": { ml: 1 } }}>
            {steps.map((step, index) => {
              const isComplete = step.role && step.amountThreshold;
              return (
                <Step key={index} active completed={Boolean(isComplete)}>
                  <StepLabel
                    icon={
                      isComplete ? (
                        <CheckCircleIcon color="success" fontSize="small" />
                      ) : (
                        <RadioButtonUncheckedIcon color="action" fontSize="small" />
                      )
                    }
                    sx={{
                      "& .MuiStepLabel-label": {
                        fontSize: "0.875rem",
                        fontWeight: isComplete ? 600 : 400,
                        color: isComplete ? "success.main" : "text.secondary",
                      },
                    }}
                  >
                    {t("WorkflowCreation.Step")} {index + 1}
                  </StepLabel>
                  <StepContent sx={{ ml: 0, pl: 2, borderLeft: "none" }}>
                    <Box sx={{ pb: 1 }}>
                      {step.role && (
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          <strong>{t("WorkflowCreation.Role")}:</strong> {getRoleLabel(step.role)}
                        </Typography>
                      )}
                      {step.amountThreshold && (
                        <Typography variant="body2">
                          <strong>{t("WorkflowCreation.Threshold")}:</strong> {step.amountThreshold}
                        </Typography>
                      )}
                      {!isComplete && (
                        <Typography variant="caption" color="text.secondary">
                          {t("WorkflowCreation.Incompleteconfiguration")}
                        </Typography>
                      )}
                    </Box>
                  </StepContent>
                </Step>
              );
            })}
          </Stepper>
        )}
      </Paper>
    </Grid>
  );
};

export default WorkflowSteper;
