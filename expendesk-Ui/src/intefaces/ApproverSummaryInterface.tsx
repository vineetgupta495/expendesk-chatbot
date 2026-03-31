export interface ApproverSummaryInterface {
    pending_requests_trip:RequestTrip | null;
    pending_requests_voucher:RequestVoucher;
    approved_requests_trip:RequestTrip | null;
    approved_requests_voucher:RequestVoucher;
    rejected_requests_trip: RequestTrip | null;
    rejected_requests_voucher: RequestVoucher;
    queried_requests_trip: RequestTrip | null;
    queried_requests_voucher: RequestVoucher;
    in_process_requests_trip:RequestTrip | null;
    in_process_requests_voucher: RequestVoucher;
    partly_approved_requests_trip: RequestTrip | null;
    partly_approved_requests_voucher:RequestVoucher;


}

export interface RequestTrip {
    trip_count: number;
    trips: Trip[];
}

export interface RequestVoucher {
    voucher_count: number;
    vouchers: Voucher[];
}

export interface Trip {
    trip_id: number;
    trip_name: string;
    from_date: string;
    to_date: string;
    project_code_list: string[];
}

export interface Voucher {
    voucher_id: number;
    expense_type: string;
    voucher_amount: number;
}

export interface ApproverDashboardCardData {
    status: string;
    trip: number;
    voucher: number;
    amount: number;
    expense_status?: string;
    trips?:Trip[] | null
}