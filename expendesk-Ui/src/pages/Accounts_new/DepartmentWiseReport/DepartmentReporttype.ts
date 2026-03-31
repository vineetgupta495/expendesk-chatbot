export interface Voucher {
  voucher_id: number;
  expense_type: string;
  claimed_amount: string;
  approved_amount: string;
}

export interface Employee {
  employee_id: number;
  employee_name: string;
  grade_name: string;
  designation_name: string;
  vouchers: Voucher[];
}

export interface DepartmentVoucherReport {
  department_id: number;
  department_code: string;
  department_name: string;
  employees: Employee[];
}

