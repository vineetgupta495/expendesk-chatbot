export interface FilterCriteria {
    employee_id?: string;
    employee_name?: string;
    department_id?: string;
    department_name?: string;
    from_date?: string;
    to_date?: string;
    cost_id?: string | '';
    project_id?: string | '';
    status_types?:string;
    status_label?:string;
    issues?:string;
    expense_type_id?: string | '';
    expense_type?: string;
  }
  

  export interface FilterState {
    searchTerm: string;
    selectedDepartment: string;
    selectedProjects: string;
    selectedCosts: string;
    dateRange: {
        from: string;
        to: string;
    };
}