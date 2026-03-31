import React, { useEffect, useState } from 'react';
import { Box, Paper, Divider, Button, Tooltip, Typography, AlertColor } from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import { useEmployeeGridColumns } from './EmployeeGridColumns';
import { useTranslation } from 'react-i18next';
import { useBulkWorkflow } from './hooks/Usebulkworkflow';
import { useBulkEmployee } from './hooks/Usebulkemployee';
import WorkflowStepsBar from './WorkflowStepsBar';
import ApproverSelection from './ApproverSelection';
import EmployeeGrid from './Employeegrid';
import { PostUpdateEmployee } from '../../../server/api/posUpdateEmployee';
import CustomAlert from '../../../components/Alert/CustomAlert';

const BulkEmployeeWorkflowCreation = () => {
  const { t } = useTranslation();

  const {
    alert,
    workflowOptions,
    selectedWorkflow,
    workflowSteps,
    designationEmployeeMap,
    selectedApprovers,
    selectedEscalationApprovers,
    loadingSteps,
    loadingApprovers,
    loadingEscalation,
    filterName,
    filterDesignation,
    filterDepartment,
    setFilterName,
    setFilterDesignation,
    setFilterDepartment,
    filteredEmployees,
    fetchWorkflows,
    handleWorkflowChange,
    handleApproverChange,
    handleEscalationApproverChange,
    getEmployeeOptionsForDesignation,
    getEscalationEmployeeOptions,
    buildAssignPayload,
    resetAll,
    handleCloseAlert,
    showAlert,
  } = useBulkWorkflow();

  const {
    employees,
    selectedEmployeeIds,
    loadingEmployees,
    setSelectedEmployeeIds,
    loadEmployees,
  } = useBulkEmployee();

  const cityOptions: { label: string; value: string | number }[] = [];
  const gradeOptions: { label: string; value: string | number }[] = [];
  const designationOptions: { label: string; value: string | number }[] = [];
  const departmentOptions: { label: string; value: string | number }[] = [];
  const roleOption: { label: string; value: string | number }[] = [];

  const columns = useEmployeeGridColumns({
    cityOptions,
    gradeOptions,
    designationOptions,
    departmentOptions,
    roleOption,
    t,
  });

  useEffect(() => {
    fetchWorkflows();
    loadEmployees();
  }, []);

  const disabledEmployeeIds = new Set(
    employees
      .filter((emp) => emp.workflow_steps && emp.workflow_steps.length > 0)
      .map((emp) => emp.employee_id)
  );

  const newlySelectedIds = Array.from(selectedEmployeeIds.ids ?? []).filter(
    (id) => !disabledEmployeeIds.has(id as number)
  );

  const allApproversFilled =
    workflowSteps.length > 0 &&
    workflowSteps.every((step) => {
      const primaryFilled =
        selectedApprovers[step.workflow_role_id] !== undefined &&
        selectedApprovers[step.workflow_role_id] !== '';

      // 👇 Use step_id instead of backup_workflow_role_id
      const escalationFilled =
        !step.backup_workflow_role_id ||
        (selectedEscalationApprovers[step.step_id] !== undefined &&
          selectedEscalationApprovers[step.step_id] !== '');

      return primaryFilled && escalationFilled;
    });

  const hasWorkflow = !!selectedWorkflow;
  const hasNewSelections = newlySelectedIds.length > 0;
  const canAssign = hasWorkflow && hasNewSelections && allApproversFilled;

  const getTooltip = () => {
    if (!hasWorkflow) return 'Please select a workflow first';
    if (!allApproversFilled) return 'Please select all approvers and escalation approvers for each step';
    if (!hasNewSelections) return 'Please select at least one employee';
    return '';
  };

  const handleClear = () => {
    resetAll();
    const preSelectedIds = employees
      .filter((emp) => emp.workflow_steps && emp.workflow_steps.length > 0)
      .map((emp) => emp.employee_id);
    setSelectedEmployeeIds({
      type: 'include',
      ids: new Set(preSelectedIds),
    });
  };

  const handleAssignWorkflow = async () => {
    const payloads = buildAssignPayload(employees, newlySelectedIds);
    try {
      const response = await PostUpdateEmployee(payloads);
      await loadEmployees();
      showAlert('success', response.data?.msg ?? 'Workflow assigned successfully!');
    } catch (error) {
      console.error('Failed to assign workflow:', error);
      showAlert('error', 'Failed to assign workflow. Please try again.');
    }
  };

  return (
    <Box sx={{ p: 1 }}>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={handleCloseAlert}
      />

      <Paper sx={{ p: 1, borderRadius: 2 }}>

        <Box sx={{ mb: 1 }}>
          <Typography
            variant="h6"
            fontWeight={600}
            color="#004d61"
            fontSize="1.1rem"
          >
            Set Approver for Employee (in bulk)
          </Typography>
        </Box>

        <WorkflowStepsBar
          workflowOptions={workflowOptions}
          selectedWorkflow={selectedWorkflow}
          workflowSteps={workflowSteps}
          loadingSteps={loadingSteps}
          onWorkflowChange={handleWorkflowChange}
        />

        <ApproverSelection
          workflowSteps={workflowSteps}
          designationEmployeeMap={designationEmployeeMap}
          selectedApprovers={selectedApprovers}
          selectedEscalationApprovers={selectedEscalationApprovers}
          loadingApprovers={loadingApprovers}
          loadingEscalation={loadingEscalation}
          getEmployeeOptionsForDesignation={getEmployeeOptionsForDesignation}
          getEscalationEmployeeOptions={getEscalationEmployeeOptions}
          onApproverChange={handleApproverChange}
          onEscalationApproverChange={handleEscalationApproverChange}
        />

        <Divider sx={{ mb: 2, mt: 1 }} />

        <EmployeeGrid
          employees={employees}
          filteredEmployees={filteredEmployees}
          columns={columns}
          selectedEmployeeIds={selectedEmployeeIds}
          loadingEmployees={loadingEmployees}
          filterName={filterName}
          filterDesignation={filterDesignation}
          filterDepartment={filterDepartment}
          onFilterNameChange={setFilterName}
          onFilterDesignationChange={setFilterDesignation}
          onFilterDepartmentChange={setFilterDepartment}
          onSelectionChange={setSelectedEmployeeIds}
        />

        {/* Footer action bar */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            mt: 2,
            pt: 2,
            borderTop: '1px solid #e0e0e0',
            gap: 1.5,
          }}
        >
          {hasNewSelections && (
            <Box
              sx={{
                px: 1.5,
                py: 0.4,
                borderRadius: '20px',
                backgroundColor: '#e8f4f8',
                border: '1px solid #004d61',
                fontSize: '0.78rem',
                color: '#004d61',
                fontWeight: 600,
              }}
            >
              {newlySelectedIds.length} employee{newlySelectedIds.length !== 1 ? 's' : ''} selected
            </Box>
          )}

          <Button
            variant="outlined"
            onClick={handleClear}
            sx={{
              fontSize: '0.85rem',
              textTransform: 'none',
              px: 2.5,
              py: 1,
              borderRadius: '8px',
              borderColor: '#b0bec5',
              color: '#546e7a',
              '&:hover': {
                borderColor: '#90a4ae',
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            Clear
          </Button>

          <Tooltip title={getTooltip()} arrow disableHoverListener={canAssign}>
            <span>
              <Button
                variant="contained"
                disabled={!canAssign}
                onClick={handleAssignWorkflow}
                startIcon={<AssignmentTurnedInIcon />}
                sx={{
                  backgroundColor: '#004d61',
                  fontSize: '0.85rem',
                  textTransform: 'none',
                  px: 3,
                  py: 1,
                  borderRadius: '8px',
                  '&:hover': { backgroundColor: '#00627a' },
                  '&.Mui-disabled': {
                    backgroundColor: '#b0bec5',
                    color: '#fff',
                  },
                }}
              >
                Assign Workflow
              </Button>
            </span>
          </Tooltip>
        </Box>

      </Paper>
    </Box>
  );
};

export default BulkEmployeeWorkflowCreation;