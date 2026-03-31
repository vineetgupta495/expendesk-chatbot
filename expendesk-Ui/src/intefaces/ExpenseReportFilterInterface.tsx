export interface ExpenseReportFilters {
    isTrip: boolean |null;
    isReviewed: boolean |null;
    invoice_no?: string | null;
    voucher_status: string | null;
    invoice_start_date: string | null;
    invoice_end_date: string | null;
    invoice_type?: string | null;
  }
  