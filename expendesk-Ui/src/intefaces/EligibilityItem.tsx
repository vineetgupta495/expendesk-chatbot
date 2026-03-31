import { VoucherExtractedData } from "./InvoiceTypeInterface";

export interface EligibilityItem {
    consolidation_date: string;
    category: string;
    current_amount: number;
    submitted_amount: number;
    approved_amount: number;
    eligible_amount: number;
    remaining_amount: number;
    eligible: boolean;
    rule_id: number;
    consumption_id: number;
    vouchers?: VoucherExtractedData[];
    voucher_with_liquor?: VoucherExtractedData[];
    duplicate_group_draft_vouchers?: VoucherExtractedData[];
    remarks?: string;
    to_date: string;
    expense_type_id: number;
};