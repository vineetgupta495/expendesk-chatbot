import React from "react";
import {
  Grid,
  Box,
  Typography,
  IconButton,
  Card,
  CardContent,
  Tooltip
} from "@mui/material";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import CustomTextInputField from "../../../components/InputFields/InputTextField";
import DeleteIcon from "@mui/icons-material/Delete";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import { useTranslation } from "react-i18next";
import { SupervisorAccount, Timer } from "@mui/icons-material";

interface StepData {
  role: string;
  amountThreshold: string;
  escalationApproverRole: string;
  escalationDays: string;
}

interface WorkflowStepsProps {
  steps: StepData[];
  roleOptions: { label: string; value: string }[];
  handleStepChange: (index: number, field: keyof StepData, value: string) => void;
  removeStep: (index: number) => void;
  designation?: any[];
  // selectedGradeId?: number | string;
  routeThroughFinance?: string;

}

const WorkflowSteps: React.FC<WorkflowStepsProps> = ({
  steps,
  roleOptions,
  handleStepChange,
  removeStep,
  routeThroughFinance,
  // selectedGradeId,
}) => {
  const { t } = useTranslation();
console.log("steps", steps)
  const financeRole = roleOptions.find(
    (r) => r.label.toLowerCase() === "finance head"
  );

  return (
    <>
      {steps.map((step, index) => {
        const isComplete = step.role && step.amountThreshold && step.escalationApproverRole && step.escalationDays;
        const isFinanceStep =
          routeThroughFinance === "Y" &&
          financeRole &&
          step.role === financeRole.value;

        return (
          <Grid item xs={12} key={index}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: isComplete ? 'success.light' : 'divider',
                borderRadius: 2,
                background: isComplete
                  ? 'linear-gradient(135deg, #e8f5e8, #f0f9f0)'
                  : 'linear-gradient(135deg, #fafafa, #ffffff)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2,
                  borderColor: 'secondary.main',
                },
              }}
            >
              <CardContent sx={{ p: 1.5 }}>
                <Grid container spacing={1} alignItems="center">
                  <Grid item xs={12} sm={5}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <AccountCircleIcon fontSize="small" color="action" />
                      <Typography variant="body2" fontWeight={500} color="text.secondary">
                        {t("WorkflowCreation.ApproverRole")}
                      </Typography>
                    </Box>
                    <CustomDropdown
                      label={t("WorkflowCreation.Role")}
                      name={`role_${index}`}
                      options={roleOptions.filter((role) => {
                        const isFinanceHead = role.label.toLowerCase() === "finance head";

                        // Allow finance role ONLY if it is already selected for this step
                        if (isFinanceHead) {
                          return step.role === role.value;
                        }

                        // Normal duplicate prevention
                        return (
                          role.value === step.role ||
                          !steps.some((s, i) => i !== index && s.role === role.value)
                        );
                      })}
                      value={step.role}
                      onChange={(e) => handleStepChange(index, "role", e.target.value)}
                      inputPadding="8.5px"
                      fullWidth
                      disabled={ isFinanceStep}
                      placeholder="Select approver role"
                    />
                  </Grid>

                  <Grid item xs={12} sm={5}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <MonetizationOnIcon fontSize="small" color="action" />
                      <Typography variant="body2" fontWeight={500} color="text.secondary">
                        {t("WorkflowCreation.AmountThreshold")}
                      </Typography>
                    </Box>
                    <CustomTextInputField
                      label=""
                      type="number"
                      name={`amountThreshold_${index}`}
                      value={step.amountThreshold}
                      onChange={(e) =>
                        handleStepChange(index, "amountThreshold", e.target.value)
                      }
                      inputPadding="8.5px"
                      fullWidth
                      disabled={isFinanceStep}
                      placeholder={t("WorkflowCreation.Enteramountthreshold")}
                    />
                  </Grid>




{/* Row 2: Escalation Approver Role + Escalation Days */}
                  <Grid item xs={12} sm={5}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                      <SupervisorAccount fontSize="small" color="action" />
                      <Typography variant="body2" fontWeight={500} color="text.secondary">
                        {t("WorkflowCreation.EscalationApproverRole", "Escalation Approver Role")}
                      </Typography>
                    </Box>
                    <CustomDropdown
                      label={t("WorkflowCreation.EscalationRole", "Escalation Role")}
                      name={`escalationApproverRole_${index}`}
                      options={roleOptions.filter((role) => {
                        const isFinanceHead =
                          role.label.toLowerCase() === "finance head";
                        if (isFinanceHead) {
                          return step.escalationApproverRole === role.value;
                        }
                        return true;
                      })}
                      value={step.escalationApproverRole}
                      onChange={(e) =>
                        handleStepChange(
                          index,
                          "escalationApproverRole",
                          e.target.value
                        )
                      }
                      inputPadding="8.5px"
                      fullWidth
                      disabled={isFinanceStep}
                      placeholder="Select escalation approver role"
                    />
                  </Grid>

                  <Grid item xs={12} sm={5}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                      <Timer fontSize="small" color="action" />
                      <Typography variant="body2" fontWeight={500} color="text.secondary">
                        {t("WorkflowCreation.EscalationDays", "Escalation Days")}
                      </Typography>
                    </Box>
                    <CustomTextInputField
                      label=""
                      type="number"
                      name={`escalationDays_${index}`}
                      value={step.escalationDays}
                      onChange={(e) =>
                        handleStepChange(index, "escalationDays", e.target.value)
                      }
                      inputPadding="8.5px"
                      fullWidth
                      disabled={isFinanceStep}
                      placeholder={t(
                        "WorkflowCreation.EnterEscalationDays",
                        "Enter escalation days"
                      )}
                    />
                  </Grid>
















                  <Grid
                    item
                    xs={12}
                    sm={2}
                    sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}
                  >
                    {steps.length > 1 && index >= 0 && !isFinanceStep && (
                      <Tooltip title="Remove this step">
                        <IconButton
                          size="small"
                          onClick={() => removeStep(index)}
                          sx={{
                            backgroundColor: 'error.main',
                            color: 'white',
                            width: 36,
                            height: 36,
                            '&:hover': {
                              backgroundColor: 'error.dark',
                              transform: 'scale(1.05)',
                            },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </>
  );
};

export default WorkflowSteps;
