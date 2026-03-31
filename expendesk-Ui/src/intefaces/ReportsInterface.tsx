import { VoucherExtractedData } from "./InvoiceTypeInterface";

export interface SubmitterReport {
    draft_vouchers:VoucherExtractedData[],
    submitted_vouchers:VoucherExtractedData[]
};