export interface HotelLineItems {
  current_task_approved_amount: string;
  task_id: any;
  approved_amount: string;
  voucher_detail_id?: number;
  bill_type: string;
  item: string | null;
  description: string;
  item_date: string;
  amount: string;
  claimed_amount: string;
  gst_amount: string | null;
  cgst_amount: string;
  sgst_amount: string;
  sgst_format: string;
  cgst_format: string;
  sac_code: string;
  is_liquor: boolean | null;
  service_type: string;
  id: string;
  date_format: string;
  amount_format: string;
  is_deleted: string;
  eligible_amount?: string;
  recall_date?: string;
  reason_deleted?: string;
  old_claimed_amount: string;
  expense_type_id: number
}



export interface VoucherExtractedData {
  next_task_id: any;
  original_voucher_id: number;
  voucher_id: number;
  employee_id: number | null;
  merchant_name: string;
  invoice_no: string;
  invoice_date: string;
  invoice_type: string | null;
  eligibility_type_id: number;
  total_pax: number | null;
  total_amount: string;
  payment_mode: string | null;
  file_name: string;
  file_image: string;
  file_url?: string
  hash_text: string;
  single_expense: boolean | null;
  trip_id: number | null;
  from_date: string;
  to_date: string;
  invoice_type_voucher_id: number;
  service_breakage: HotelLineItems[];  // Define structure if known
  liquor_items: HotelLineItems[];      // Define structure if known
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  accommodation_category: string | null;
  guest_company_name: string;
  guest_company_gst_no: string;
  vendor_company_gst_no: string;
  pincode: string;
  city: string;
  state: string;
  amount: string;
  gst_amount: string;
  cgst_amount: string;
  sgst_amount: string;
  contains_liquor: string;
  from_location: string;
  to_location: string;
  distance: string;
  departure_date: string;
  departure_time: string;
  arrival_date: string;
  arrival_time: string;
  intra_inter_city: string;
  voucher_particulars: string | null;
  total_days_stayed: string;
  currency: string;
  total_amount_format: string;
  date_format: number;
  checkin_date_format: number;
  checkout_date_format: number;
  gst_format: string;
  sgst_format: string;
  cgst_format: string;
  departure_date_format: string;
  arrival_date_format: string;
  status: string;
  is_duplicate: string;
  allow: string;
  is_deleted: string;
  trip_name: string;
  no_of_hours: string;
  mode_of_travel?: string | null;
  travel_class?: string | null;
  vehicle_fuel_type?: string | null;
  vehicle_type?: string | null;
  cab_type?: string | null;
  claimed_amount: string;
  expense_type_id: number | null;
  is_submitted?: string
  remarks?: string | null;
  duplicate_from_draft_voucher: boolean;
  duplicate_from_submitted_voucher: boolean;
  updated_on: string;
  employee_name: string;
  duplicate_group_draft_vouchers: VoucherExtractedData[] | [];
  duplicate_group_submitted_vouchers: VoucherExtractedData[] | [];
  expense_status: string;

  is_manual?: string;
  advance_amount: number | null;

  old_claimed_amount: string | null;
  task_id: number | null;
  approved_amount: string | null;
  current_task_approved_amount: string | null;
  current_task_id: number | null;
  current_task_old_approved_amount: string | null;
  hotel_expense_type_changed: string | null;
  prev_expense_type_id: number | null;
  reason_deleted?: string;
}


export interface ConveyanceFormData {
  mode_of_travel: string;
  travel_class: string | null;
  vehicle_fuel_type: string | null;
  vehicle_type: string | null;
  cab_type: string | null;
}