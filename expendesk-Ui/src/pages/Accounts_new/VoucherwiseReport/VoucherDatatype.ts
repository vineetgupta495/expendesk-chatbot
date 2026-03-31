export interface VoucherData {
    id: string;
    voucher_id: number;
    employee_code: string;
    employee_name: string;
    department_name: string;
    invoice_no: string;
    expense_type_name: string;
    total_amount: number;
    claimed_amount: number;
    approved_amount: number;
    trip_name: string;
    expense_status: string;
    status?: 'Approved' | 'Rejected' | 'Pending' | 'Query';
    submitted_date?: string;
    invoice_date?: string;
    approvalDate?: string;
    approver?: string;
    approvedBy ?: string;
    description?: string;
    has_image?: string;
    executed_by?: string;
    executed_on?: string
  }

  export interface EmployeeSummary {
    id: string;
    employeeName: string;
    department: string;
    totalExpenses: number;
    approved: number;
    rejected: number;
    pending: number;
    issues: number;
  }