import React, { useEffect, useState } from "react";
import { Grid } from "@mui/material";
import WorkflowManager from "./WorkflowManager";
import FormActions from "../../../../components/FormActions";
import { DisplayEmployeeData } from "../../../../intefaces/EmployeeCreationInterface";
interface WorkflowRow {
  label: string;
  role: string;
  employee: string | number;
  backupEmployee?: string | number; 
  from: string;
  to: string;
  workflow_name: string;
  workflow_role_id: number;
}

interface WorkflowSectionProps {
  workflowData: WorkflowRow[];
  setWorkflowData: React.Dispatch<React.SetStateAction<WorkflowRow[]>>;
  employeeOptions: any;
  employees: DisplayEmployeeData[];
  initialData: any;
  editIndex: any;
  isWorkflowValid?: boolean;
  // handleEmployeeChange: (index: number, value: string | number) => void;
  handleEmployeeChange: (
  index: number,
  value: string | number,
  type?: "main" | "backup"
) => void;
onWorkflowSelect?: (workflowId: string | number | null) => void;
  handleDateChange: (index: number, field: "from" | "to", value: string) => void;
  handleSaveWorkflow: () => void;
  handleCancelWorkflow: () => void;
  t: (key: string) => string;
}

const WorkflowSection: React.FC<WorkflowSectionProps> = ({
  workflowData,
  setWorkflowData,
  employeeOptions,
  initialData,
  editIndex,
  employees,
  isWorkflowValid,
  handleEmployeeChange,
  handleDateChange,
  handleSaveWorkflow,
  handleCancelWorkflow,
   onWorkflowSelect,
  t,
}) => {

  console.log("editIndex", editIndex);
  console.log("workflowData in WorkflowSection", workflowData);
  const saveButtonLabel =
    editIndex !== null ? t("common.Update") : t("common.save");
  const [hasDefaultDate, setHasDefaultDate] = useState(false)
  const [hasUserChangedDate, setHasUserChangedDate] = useState(false);
  const [hasEmployeeChanged, setHasEmployeeChanged] = useState(false); // ✅ NEW

  const handleDefaultDateUsed = (index: number) => {
    setHasDefaultDate(true);
  };
useEffect(() => {
  setHasDefaultDate(false);
  setHasUserChangedDate(false);
  setHasEmployeeChanged(false);
}, [editIndex]);
  return (
    <>
      <WorkflowManager
        workflowData={workflowData}
        setWorkflowData={setWorkflowData}
        employeeOptions={employeeOptions}
        initialData={initialData}
        editIndex={editIndex}
        onWorkflowSelect={onWorkflowSelect}
        //handleEmployeeChange={handleEmployeeChange}
        // handleEmployeeChange={(index, value) => {
        //   handleEmployeeChange(index, value);
        //   setHasEmployeeChanged(true); // ✅ track change
        // }}
        handleEmployeeChange={(index: number, value: string | number, type?: "main" | "backup") => {
  handleEmployeeChange(index, value, type);
  setHasEmployeeChanged(true);
}}
        handleDateChange={handleDateChange}
        onDefaultValidFromUsed={handleDefaultDateUsed}
        onUserChangedDate={() => setHasUserChangedDate(true)}
        employees={employees}
      />

      <Grid item xs={12}>
        <FormActions
          isFormValid={isWorkflowValid}
          onSave={handleSaveWorkflow}
          onCancel={handleCancelWorkflow}
          editIndex={editIndex}
          saveButtonLabel={saveButtonLabel}
          hasDefaultDate={!!hasDefaultDate}
          hasUserChangedDate={hasUserChangedDate}
          hasEmployeeChanged={hasEmployeeChanged}
        />
      </Grid>
    </>
  );
};

export default WorkflowSection;