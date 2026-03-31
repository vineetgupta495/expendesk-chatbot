import React, { useState, useEffect } from "react";
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import WorkflowSteps from "./WorkflowSteps";
import FormActions from "../../../components/FormActions";
import WorkflowSteper from "./WorkflowStper";
import WorkflowHeaderCard from "./WorkflowHeaderCard";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import CustomAlert from "../../../components/Alert/CustomAlert";
 
interface StepData {
  role: string;
  amountThreshold: string;
  escalationApproverRole: string;
  escalationDays: string;
}
 
interface WorkflowFormProps {
  initialData: {
    workflowName: string;
    // grade: string;
    routeThroughFinance?: string;
    steps: StepData[];
  };
  onDataChange: (data: any) => void;
  onSave: () => void;
  onCancel: () => void;
  // gradeOptions: { label: string; value: string }[];
  roleOptions: { label: string; value: string }[];
  editIndex: any;
  designation: any[];
}

const WorkflowForm: React.FC<WorkflowFormProps> = ({
  initialData,
  onDataChange,
  onSave,
  onCancel,
  // gradeOptions,
  roleOptions,
  editIndex,
  designation
}) => {
  const [formData, setFormData] = useState(initialData);
  const { t } = useTranslation();
  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);
  const [alert, setAlert] = useState<{ open: boolean; type: 'success' | 'error'; message: string }>({
    open: false,
    type: 'success',
    message: '',
  });
  console.log("roleOptions", roleOptions)
console.log("formData in WorkflowForm", initialData)
  useEffect(() => {
    if (formData.routeThroughFinance === "Y") {
      const financeRole = roleOptions.find(
        (r) => r.label.toLowerCase() === "finance head"
      );

      if (!financeRole) return;

      const alreadyExists = formData.steps.some(
        (step) => step.role === financeRole.value
      );

      if (!alreadyExists) {
        const updatedSteps = [
          ...formData.steps,
          { role: financeRole.value, amountThreshold: "0" , escalationApproverRole: "", escalationDays: "" },
        ];

        handleChange("steps", updatedSteps);
      }
    } else {
      const financeRole = roleOptions.find(
        (r) => r.label.toLowerCase() === "finance head"
      );

      if (!financeRole) return;

      const updatedSteps = formData.steps.filter(
        (step) => step.role !== financeRole.value
      );

      if (updatedSteps.length !== formData.steps.length) {
        handleChange("steps", updatedSteps);
      }
    }
  }, [formData.routeThroughFinance, roleOptions]);

  const handleChange = (field: string, value: any) => {
    const updatedData = { ...formData, [field]: value };
    setFormData(updatedData);
    onDataChange(updatedData);
  };
 
 
const handleStepChange = (index: number, field: keyof StepData, value: string) => {
    const newSteps = [...formData.steps];
    newSteps[index][field] = value;
 
 
    handleChange("steps", newSteps);
};
  console.log("formData", formData)
 
 
const addStep = () => {
  const financeRoleForCount = roleOptions.find(
    (r) => r.label.toLowerCase() === "finance head"
  );
  const nonFinanceStepsCount = formData.steps.filter(
    (step) => step.role !== financeRoleForCount?.value
  ).length;
 
  if (nonFinanceStepsCount.toString() >= maxApproverLevels) {
    setAlert({
      open: true,
      type: "error",
      message: `You cannot add more than ${maxApproverLevels} approver levels`,
    });
    return;
  }
 
  const newStep = { role: "", amountThreshold: "", escalationApproverRole: "", escalationDays: "" };
 
  const financeRole = roleOptions.find(
    (r) => r.label.toLowerCase() === "finance head"
  );
 
  if (formData.routeThroughFinance === "Y" && financeRole) {
    const financeIndex = formData.steps.findIndex(
      (step) => step.role === financeRole.value
    );
 
    if (financeIndex !== -1) {
      const updatedSteps = [...formData.steps];
      updatedSteps.splice(financeIndex, 0, newStep);
      handleChange("steps", updatedSteps);
      return;
    }
  }
 
  handleChange("steps", [...formData.steps, newStep]);
};
  const removeStep = (index: number) => {
    const newSteps = formData.steps.filter((_, i) => i !== index);
    handleChange("steps", newSteps);
  };
 
  const isFormValid =
    !!formData.workflowName &&
    formData.steps.every(step => step.role && step.amountThreshold);
  const completedSteps = formData.steps.filter(step => step.role && step.amountThreshold && step.escalationApproverRole && step.escalationDays).length;
 
  const getRoleLabel = (roleValue: string) => {
    const role = roleOptions.find(r => r.value === roleValue);
    return role ? role.label : roleValue;
  };
const maxApproverLevels = localStorage.getItem("maxApprovalLevels") || 0;
  // const selectedGradeId = formData.grade;

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 1 }}>
      <WorkflowHeaderCard
        editIndex={editIndex}
        completedSteps={completedSteps}
        totalSteps={formData.steps.length}
        formData={formData}
        // gradeOptions={gradeOptions}
        handleChange={handleChange}
      />
      <Card
        elevation={0}
        sx={{
          mb: 1,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={300} color="text.primary">
                {t("WorkflowCreation.ApprovalWorkflow")}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                ({formData.steps.length} step{formData.steps.length !== 1 ? 's' : ''})
              </Typography>
            </Box>

            <Button
              size="small"
              onClick={addStep}
              startIcon={<AddIcon fontSize="small" />}
              variant="outlined"
              sx={{
                borderColor: 'primary.main',
                color: 'primary.main',
                backgroundColor: 'white',
                fontSize: '0.8rem',
                fontWeight: 600,
                px: 2.5,
                py: 0.8,
                textTransform: 'none',
                borderRadius: 2,
                boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                  transform: 'scale(1.05)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                },
              }}
            >
              {t("WorkflowCreation.AddStep")}
            </Button>

          </Box>



          <Grid container spacing={1}>
            <WorkflowSteper steps={formData.steps} getRoleLabel={getRoleLabel} />
            <Grid item xs={12} lg={8}>
              <Grid container spacing={1}>
                <WorkflowSteps
                  steps={formData.steps}
                  roleOptions={roleOptions}
                  handleStepChange={handleStepChange}
                  removeStep={removeStep}
                  designation={designation}
                  // selectedGradeId={selectedGradeId}
                  routeThroughFinance={formData.routeThroughFinance}
                />
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, #f8faff, #ffffff)",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ py: 0.5, px: 2, "&:last-child": { pb: 0.5 } }}>
          <FormActions
            isFormValid={isFormValid}
            onSave={onSave}
            onCancel={onCancel}
            editIndex={editIndex}
            hasDefaultDate={true}
            hasUserChangedDate={true}
          />
        </CardContent>
      </Card>
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />
    </Box>
  );
};

export default WorkflowForm;