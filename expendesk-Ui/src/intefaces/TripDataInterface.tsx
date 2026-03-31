export interface TripData {
    from_date: string; // format: "DD-MM-YYYY"
    to_date: string;   // format: "DD-MM-YYYY"
    trip_name?: string;
    employee_id?: string;
    expense_status?: string;
    project_id?: string[];
    trip_id?: string | number;
    amount?: number;
    city_id?: string[];
    cost_id?: string[];
    eligibility_type_id: number,
    description?: string;
  }