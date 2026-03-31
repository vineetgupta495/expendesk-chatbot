import React, { useEffect, useRef, useState } from "react";
import { Grid, Box, Button } from "@mui/material";
import EmployeeBasicDetailsForm from "./EmployeeBasicDetailsForm";
import { DisplayEmployeeData } from "../useEmployeeColumns";
import { useTranslation } from "react-i18next";
import EmployeeFormActions from "./EmployeeFormActions";
import WorkflowSection from "../Workflow_Section/WorkflowSection";

interface EmployeeData {
  employee_name: string;
  employee_code: string;
  employee_id?: any;
  email_id: string;
  password: string;
  city_id: string | number;
  grade_id: string | number;
  designation_id: string | number;
  department_id: string | number;
  workflow_id?: string | number | null;
  role_ids: (string | number)[];
}

interface WorkflowRow {
  label: string;
  role: string;
  employee: string | number;
  backupEmployee?: string | number;
  from: string;
  to: string;
  workflow_name: string;
  workflow_role_id: number;
  backup_workflow_role_id?: number;
}

interface EmployeeFormProps {
  initialData: EmployeeData;
  onDataChange: (data: EmployeeData) => void;
  onSave: (isWorkflow?: boolean) => void;
  onCancel: () => void;
  cityOptions: { label: string; value: string }[];
  gradeOptions: { label: string; value: string }[];
  designationOptions: { label: string; value: string }[];
  departmentOptions: { label: string; value: string }[];
  roleOption: { label: string; value: string }[];
  editIndex: any;
  showWorkflowManager: boolean;
  designationEmployeeMap: any;
  workflowData: WorkflowRow[];
  setShowWorkflowManager: (show: boolean) => void;
  setWorkflowData: React.Dispatch<React.SetStateAction<WorkflowRow[]>>;
  employees: DisplayEmployeeData[];
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({
  initialData,
  editIndex,
  onDataChange,
  onSave,
  onCancel,
  cityOptions,
  gradeOptions,
  designationOptions,
  departmentOptions,
  roleOption,
  workflowData,
  showWorkflowManager,
  designationEmployeeMap,
  setShowWorkflowManager,
  setWorkflowData,
  employees,
}) => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isDirty, setIsDirty] = useState(false);
  // Snapshot of data at the time the form opened / editIndex changed
  const snapshotRef = useRef<string>(JSON.stringify(initialData));
  const { t } = useTranslation();

  const handleChange = (field: keyof EmployeeData, value: any) => {
    const updated = { ...initialData, [field]: value };
    onDataChange(updated);
    validateField(field, value);
    setIsDirty(JSON.stringify(updated) !== snapshotRef.current);
  };

  const validateField = (field: keyof EmployeeData, value: any) => {
    let error = "";

    if (field === "email_id") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
      if (!value) error = "Email is required";
      else if (!emailRegex.test(value)) error = "Invalid email format";
    }

    if (field === "password") {
      if (!value) error = "Password is required";
      else if (value.length < 8) error = "Password must be at least 8 characters";
      else if (!/[!@#$%^&*(),.?\":{}|<>]/.test(value))
        error = "Password must include at least one special character";
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isFormValid = !!(
    initialData.employee_name &&
    initialData.employee_code &&
    initialData.email_id
  );

  // const isWorkflowValid = workflowData.every(
  //   (row) => row.employee && (!row.backupEmployee || row.backupEmployee)
  // );
const isWorkflowValid = workflowData
  .filter((row) => !(row as any).isHistoryRow)
  .every((row) => row.employee && (!row.backupEmployee || row.backupEmployee));
  const handleEmployeeChange = (
    index: number,
    value: string | number,
    type: "main" | "backup" = "main"
  ) => {
    setWorkflowData((prev) => {
      const updated = [...prev];
      if (type === "backup") {
        updated[index] = { ...updated[index], backupEmployee: value };
      } else {
        updated[index] = { ...updated[index], employee: value };
      }
      return updated;
    });
  };

  const handleDateChange = (
    index: number,
    field: "from" | "to",
    value: string
  ) => {
    setWorkflowData((prev: WorkflowRow[]) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSaveWorkflow = () => {
    onSave(true);
  };

  const handleCancelWorkflow = () => {
    onCancel();
  };

  const handleEmployeeSave = () => {
    onSave(false);
  };

  return (
    <Box
      sx={{
        p: 1,
        borderRadius: 3,
        background: "linear-gradient(145deg, #ffffff 0%, #f8faff 100%)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
      }}
    >
      <Grid container spacing={2}>
        <EmployeeBasicDetailsForm
          initialData={initialData}
          errors={errors}
          editIndex={editIndex}
          handleChange={handleChange}
          cityOptions={cityOptions}
          gradeOptions={gradeOptions}
          designationOptions={designationOptions}
          departmentOptions={departmentOptions}
          roleOption={roleOption}
        />

        <Grid item xs={12}>
          <Grid
            container
            alignItems="center"
            justifyContent="space-between"
            sx={{ width: "100%" }}
          >
            <Grid item xs={4}></Grid>

            <Grid item xs={4} sx={{ display: "flex", justifyContent: "flex-end" }}>
              <EmployeeFormActions
                isFormValid={isFormValid}
                isDirty={isDirty}
                onSave={handleEmployeeSave}
                onCancel={onCancel}
                editIndex={editIndex}
                t={t}
              />
            </Grid>
          </Grid>
        </Grid>

        {
        // showWorkflowManager && 
        (
          <WorkflowSection
            workflowData={workflowData}
            setWorkflowData={setWorkflowData}
            employees={employees}
            employeeOptions={designationEmployeeMap.data}
            initialData={initialData}
            editIndex={editIndex}
            isWorkflowValid={isWorkflowValid}
            handleEmployeeChange={handleEmployeeChange}
            onWorkflowSelect={(workflowId) => {
              onDataChange({ ...initialData, workflow_id: workflowId?.toString() });
            }}
            handleDateChange={handleDateChange}
            handleSaveWorkflow={handleSaveWorkflow}
            handleCancelWorkflow={handleCancelWorkflow}
            t={t}
          />
        )}
      </Grid>
    </Box>
  );
};

export default EmployeeForm;