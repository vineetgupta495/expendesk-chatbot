import { VoucherExtractedData } from "./InvoiceTypeInterface";

export interface ResubmitVoucherInterface {
    voucher_list: VoucherExtractedData[];
    consolidation_list: ConsolidationList[];
    trip_remarks:string;
    is_trip: string; 
    is_resubmit: string;
    query_id?: number;
    task_id?: number;
    query_response?: string;
    task_status?: string;
};

export interface ConsolidationList {
    consolidation_date: string;
    expense_type_id: number | null;
    remarks: string;
}