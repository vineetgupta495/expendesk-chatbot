import { VoucherExtractedData } from "./InvoiceTypeInterface"

export interface SubordinateData {
    task_id: Number,
    task_description: string,
    voucher_id: Number,
    step_sequence: Number|null,
    assigned_to: Number,
    assigned_by: Number,
    assigned_on: string,
    due_date: string,
    executed_by: Number|null,
    executed_on: Number|null,
    action_type: string,
    comments: string|null,
    is_escalated: null,
    escalated_to: null,
    escalated_on: null,
    consid_wise_approve_ammount: null,
    approved_amount: null,
    associated_voucher:VoucherExtractedData
  };