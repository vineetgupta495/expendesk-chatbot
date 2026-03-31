export interface WorkflowRow {
    label: string;
    role: string;
    employee: string | number;
    backupEmployee?: string | number; 
    from: string;
    to: string;
    workflow_name: string;
    workflow_role_id: number;
    employee_workflow_role_id?: number;
    backup_workflow_role_id?: number;
    route_through_finance_head?: string;
    isHistoryRow?: boolean; // ✅ add this
}


export interface Role {
    role_id: number;
    role_name: string;
}

export interface WorkflowStep {
    effected_from: string;
    effected_to: string;
    employee_id: number;
    backup_employee_id?: number;
    step_sequence: number;
    workflow_role_id: number;
    employee_workflow_role_id?: number;
    backup_workflow_role_id?: number;
}

export interface Employee {
    employee_id?: number;
    employee_name: string;
    employee_code: string;
    email_id: string;
    password: string;
    city_id: string | number;
    grade_id: string | number;
    designation_id: string | number;
    department_id: string | number;
    workflow_id?: string | number |null;
    role_ids: (string | number)[];
    roles?: Role[];
    created_on?: string;
    workflow_steps?: WorkflowStep[];
}

export interface DisplayEmployeeData {
    id: string | number;
    employee_id?: number;
    employee_name: string;
    employee_code: string;
    email_id: string;
    created_on?: string;
    city_id: string;
    grade_id: string;
    designation_id: string;
    department_id: string;
    workflow_id?: string | number | null;
    roles?: Role[];
    role_ids?: (string | number)[];
    workflow_steps?: WorkflowStep[];
    _index: number;
}

export interface Option {
    label: string;
    value: string;
}

export interface AlertState {
    open: boolean;
    type: 'success' | 'error';
    message: string;
}

export const INITIAL_EMPLOYEE_DATA: Employee = {
    employee_name: "",
    employee_code: "",
    email_id: "",
    password: "",
    city_id: "",
    grade_id: "",
    designation_id: "",
    department_id: "",
    workflow_id: "" as string | number | null,
    role_ids: [],
};
export interface ActualApiResponse<T = any> {
  success: boolean;
  msg: string;
  data: T;
}

export interface WorkflowStepAPI {
  step_name: string;
  voucher_amount_threshold: number;
  step_sequence: number;
  workflow_role_id: number;
}

export interface WorkflowAPIData {
  workflow_name: string;
  grade_id: number;
  steps: WorkflowStepAPI[];
  workflow_id: number;
  route_through_finance_head: string;
}

export interface WorkflowAPIResponse {
  success: boolean;
  msg: string;
  data: WorkflowAPIData;
}
