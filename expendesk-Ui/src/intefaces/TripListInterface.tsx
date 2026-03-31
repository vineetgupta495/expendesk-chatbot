export interface Trip {
    id?: number;
    trip_id: number;
    trip_name: string;
    from_date: string;
    to_date: string;
    project_code_list?: string[];
    eligibility_type_id?: number,
    description?: string,
    advance_amount?: number
    amount?: number,
    no_of_voucher?: number | undefined;

}