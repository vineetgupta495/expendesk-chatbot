import { useState, useMemo } from 'react';
import { getAllAvailableWorkflow } from '../../../../server/api/getAllAvailableWorkflow';
import { PostDesignationForEmployee } from '../../../../server/api/postDesignationIds';
import { getAllAvailableWorkflowSteps } from '../../../../server/api/getWorkFlowStep';
import { GetEscalatedEmployees } from '../../../../server/api/getEscationEmployee'; // adjust path
import { DisplayEmployeeData } from '../EmployeeGridColumns';
import { AlertColor } from '@mui/material';

export interface Workflow {
  workflow_id: number;
  workflow_description: string;
  is_active: string;
  route_through_finance: string;
}

export interface WorkflowStep {
  step_id: number;
  step_sequence: number;
  step_name: string;
  workflow_role_id: number;
  workflow_role_name: string | null;
  backup_workflow_role_id: number | null;
  backup_workflow_role_name: string | null;
  voucher_amount_threshold: number;
  escalation_days: number;
}

export interface EmployeeOption {
  employee_id: number;
  name: string;
}

export interface DesignationEmployeeMap {
  designation_id: number;
  employees: EmployeeOption[];
}

// Same shape as DesignationEmployeeMap but keyed by backup_workflow_role_id
export interface EscalationEmployeeMap {
  designation_id: number;
  employees: EmployeeOption[];
}

interface UseBulkWorkflowReturn {
  workflowOptions: { label: string; value: number }[];
  selectedWorkflow: number | '';
  workflowSteps: WorkflowStep[];
  designationEmployeeMap: DesignationEmployeeMap[];
  escalationEmployeeMap: EscalationEmployeeMap[];
  selectedApprovers: Record<number, number | ''>;
  selectedEscalationApprovers: Record<number, number | ''>;
  loadingWorkflows: boolean;
  loadingSteps: boolean;
  loadingApprovers: boolean;
  loadingEscalation: boolean;
  alert: {
    open: boolean;
    type: AlertColor;
    message: string;
  };
  showAlert: (type: AlertColor, message: string) => void;
  handleCloseAlert: () => void;
  // Filter
  filterName: string;
  filterDesignation: string;
  filterDepartment: string;
  setFilterName: (val: string) => void;
  setFilterDesignation: (val: string) => void;
  setFilterDepartment: (val: string) => void;
  filteredEmployees: (employees: DisplayEmployeeData[]) => DisplayEmployeeData[];
  // Handlers
  fetchWorkflows: () => Promise<void>;
  handleWorkflowChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleApproverChange: (designationId: number, e: React.ChangeEvent<HTMLInputElement>) => void;
  handleEscalationApproverChange: (backupRoleId: number, e: React.ChangeEvent<HTMLInputElement>) => void;
  getEmployeeOptionsForDesignation: (designationId: number) => { label: string; value: number }[];
  getEscalationEmployeeOptions: (backupRoleId: number) => { label: string; value: number }[];
  buildAssignPayload: (employees: DisplayEmployeeData[], newlySelectedIds: (string | number)[]) => object[];
  resetAll: () => void;
}

export const useBulkWorkflow = (): UseBulkWorkflowReturn => {
  const [workflowOptions, setWorkflowOptions] = useState<{ label: string; value: number }[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<number | ''>('');
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [designationEmployeeMap, setDesignationEmployeeMap] = useState<DesignationEmployeeMap[]>([]);
  const [escalationEmployeeMap, setEscalationEmployeeMap] = useState<EscalationEmployeeMap[]>([]);
  const [selectedApprovers, setSelectedApprovers] = useState<Record<number, number | ''>>({});
  const [selectedEscalationApprovers, setSelectedEscalationApprovers] = useState<Record<number, number | ''>>({});
  const [loadingWorkflows, setLoadingWorkflows] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState(false);
  const [loadingApprovers, setLoadingApprovers] = useState(false);
  const [loadingEscalation, setLoadingEscalation] = useState(false);
  const [alert, setAlert] = useState<{
    open: boolean;
    type: AlertColor;
    message: string;
  }>({
    open: false,
    type: 'success',
    message: '',
  });

  const showAlert = (type: AlertColor, message: string) => {
    setAlert({ open: true, type, message });
  };

  const handleCloseAlert = () => {
    setAlert((prev) => ({ ...prev, open: false }));
  };
  // Filter state
  const [filterName, setFilterName] = useState('');
  const [filterDesignation, setFilterDesignation] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');

  // Returns filtered employees based on current filter values
  const filteredEmployees = useMemo(
    () => (employees: DisplayEmployeeData[]) =>
      employees.filter((emp) => {
        const nameMatch = (emp.employee_name ?? '')
          .toLowerCase()
          .includes(filterName.toLowerCase());
        const designationMatch = (emp.designation_name ?? '')
          .toLowerCase()
          .includes(filterDesignation.toLowerCase());
        const departmentMatch = (emp.department_name ?? '')
          .toLowerCase()
          .includes(filterDepartment.toLowerCase());
        return nameMatch && designationMatch && departmentMatch;
      }),
    [filterName, filterDesignation, filterDepartment]
  );

  const fetchWorkflows = async () => {
    try {
      setLoadingWorkflows(true);
      const response = await getAllAvailableWorkflow();
      if (response.data.success) {
        const activeWorkflows: Workflow[] = response.data.data.filter(
          (wf: Workflow) => wf.is_active === 'Y'
        );
        setWorkflowOptions(
          activeWorkflows.map((wf) => ({
            label: wf.workflow_description,
            value: wf.workflow_id,
          }))
        );
      }
    } catch (error) {
      console.error('Failed to fetch workflows', error);
    } finally {
      setLoadingWorkflows(false);
    }
  };

  const fetchApproversByDesignation = async (designationIds: number[]) => {
    try {
      setLoadingApprovers(true);
      const response = await PostDesignationForEmployee({ designationIds });
      if (response.data.success) {
        setDesignationEmployeeMap(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch approvers', error);
    } finally {
      setLoadingApprovers(false);
    }
  };

  const fetchEscalationEmployees = async (designationIds: number[]) => {
    try {
      setLoadingEscalation(true);
      const response = await GetEscalatedEmployees({ designationIds });
      if (response.data.success) {
        setEscalationEmployeeMap(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch escalation employees', error);
    } finally {
      setLoadingEscalation(false);
    }
  };

  const handleWorkflowChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const workflowId = Number(e.target.value);
    setSelectedWorkflow(workflowId);
    setWorkflowSteps([]);
    setDesignationEmployeeMap([]);
    setEscalationEmployeeMap([]);
    setSelectedApprovers({});
    setSelectedEscalationApprovers({});

    if (!workflowId) return;

    try {
      setLoadingSteps(true);
      const response = await getAllAvailableWorkflowSteps(workflowId);
      if (response.data.success) {
        const steps: WorkflowStep[] = response.data.data.steps ?? [];
        setWorkflowSteps(steps);

        // Primary approvers — unique workflow_role_ids
        const designationIds = [...new Set(steps.map((s) => s.workflow_role_id))];
        await fetchApproversByDesignation(designationIds);

        // Escalation approvers — unique backup_workflow_role_ids (excluding nulls)
        const backupRoleIds = [
          ...new Set(
            steps
              .map((s) => s.backup_workflow_role_id)
              .filter((id): id is number => id !== null)
          ),
        ];
        if (backupRoleIds.length > 0) {
          await fetchEscalationEmployees(backupRoleIds);
        }
      }
    } catch (error) {
      console.error('Failed to fetch workflow steps', error);
    } finally {
      setLoadingSteps(false);
    }
  };

  const handleApproverChange = (
    designationId: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSelectedApprovers((prev) => ({
      ...prev,
      [designationId]: Number(e.target.value),
    }));
  };
  const handleEscalationApproverChange = (
    stepId: number, // 👈 now step_id
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSelectedEscalationApprovers((prev) => ({
      ...prev,
      [Number(stepId)]: Number(e.target.value),
    }));
  };
  const getEmployeeOptionsForDesignation = (designationId: number) => {
    const found = designationEmployeeMap.find((d) => d.designation_id === designationId);
    return (found?.employees ?? []).map((emp) => ({
      label: emp.name,
      value: emp.employee_id,
    }));
  };

  const getEscalationEmployeeOptions = (backupRoleId: number) => {
    const found = escalationEmployeeMap.find((d) => d.designation_id === backupRoleId);
    return (found?.employees ?? []).map((emp) => ({
      label: emp.name,
      value: emp.employee_id,
    }));
  };

  const getEffectedFrom = (): string => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // 1-indexed
    const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
    const defaultValidFrom = new Date(fyStartYear, 3, 1); // April 1st of FY start
    return defaultValidFrom.toISOString().split('T')[0]; // "YYYY-MM-DD"
  };

  const buildAssignPayload = (
    employees: DisplayEmployeeData[],
    newlySelectedIds: (string | number)[]
  ) => {
    const effected_from = getEffectedFrom();

    const employee_workflow_steps = [...workflowSteps]
      .sort((a, b) => a.step_sequence - b.step_sequence)
      .map((step) => ({
        step_sequence: step.step_sequence,
        workflow_role_id: step.workflow_role_id,
        employee_id: selectedApprovers[step.workflow_role_id] || null,
        effected_from,
        effected_to: '',
        is_create: true,
        backup_workflow_role_id: step.backup_workflow_role_id ?? null,
        backup_employee_id: step.backup_workflow_role_id
          ? (selectedEscalationApprovers[step.step_id] || null) // 👈 read by step_id
          : null,
      }));

    return newlySelectedIds.map((employeeId) => {
      const emp = employees.find((e) => e.employee_id === employeeId);
      return {
        employee_name: emp?.employee_name ?? null,
        employee_code: emp?.employee_code ?? null,
        email_id: emp?.email_id ?? null,
        employee_id: emp?.employee_id ?? null,
        password: null,
        city_id: emp?.city_id ? Number(emp.city_id) : null,
        department_id: emp?.department_id ? Number(emp.department_id) : null,
        designation_id: emp?.designation_id ? Number(emp.designation_id) : null,
        grade_id: emp?.grade_id ? Number(emp.grade_id) : null,
        pin_code: 70001,
        role_ids: emp?.roles?.map((r) => r.role_id) ?? [],
        workflow_id: selectedWorkflow ? Number(selectedWorkflow) : null,
        employee_workflow_steps,
      };
    });
  };

  const resetAll = () => {
    setSelectedWorkflow('');
    setWorkflowSteps([]);
    setDesignationEmployeeMap([]);
    setEscalationEmployeeMap([]);
    setSelectedApprovers({});
    setSelectedEscalationApprovers({});
    setFilterName('');
    setFilterDesignation('');
    setFilterDepartment('');
  };

  return {
    alert,
    workflowOptions,
    selectedWorkflow,
    workflowSteps,
    designationEmployeeMap,
    escalationEmployeeMap,
    selectedApprovers,
    selectedEscalationApprovers,
    loadingWorkflows,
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
  };
};