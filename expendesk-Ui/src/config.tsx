import { VoucherExtractedData } from "./intefaces/InvoiceTypeInterface";
import { authService } from "./services/api";

// ===== API VERSIONING CONFIG =====
// Change API_VERSION here to switch all API calls from v1 to v2, v3, etc.
export const API_CONFIG = {
  VERSION: 'v1',
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8484',
};

export const getApiBaseUrl = () => {
  return `${API_CONFIG.BASE_URL}/api/${API_CONFIG.VERSION}`;
};
// ===================================

export const paymentModes = [{ label: 'Cash', value: 'cash' },
{ label: 'Card', value: 'card' },
{ label: 'UPI', value: 'upi' },
{ label: 'Online', value: 'online' },];


export const billTypeOptions = [
  { label: 'Accommodation', value: 'accommodation' },
  { label: 'Food', value: 'food' },
  { label: 'Conveyance', value: 'Conveyance' },
  { label: 'Other', value: 'other' },
];

export const modeOfTravelOptions = [
  { label: 'Train', value: 'train' },
  { label: 'Flight', value: 'flight' },
  { label: 'Bus', value: 'bus' },
  { label: 'Cab', value: 'cab' },
  { label: 'Other', value: 'other' }
]

export const travelClassOptions = [
  { label: 'Economy', value: 'economy' },
  { label: 'Business', value: 'business' },
  { label: 'First Class', value: 'first_class' },
  { label: 'Sleeper', value: 'sleeper' },
  { label: 'AC', value: 'ac' },
  { label: 'Non-AC', value: 'non_ac' },
  { label: 'Other', value: 'other' }
]

export const vehicleFuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'CNG', value: 'cng' },
  { label: 'Electric', value: 'electric' },
  { label: 'Other', value: 'other' }
]

export const wheelTypeOptions = [
  { label: '2-Wheeler', value: '2_wheeler' },
  { label: '3-Wheeler', value: '3_wheeler' },
  { label: '4-Wheeler', value: '4_wheeler' },
  { label: 'Other', value: 'other' }
]

export const vehicleArrangementOptions = [
  { label: 'Self', value: 'self' },
  { label: 'Company', value: 'company' },
  { label: 'Other', value: 'other' }
]


export const journeyOptions = [
  { label: 'Domestic', value: 'domestic' },
  { label: 'International', value: 'international' },
];

export const getVoucherStatusOptions = (t: any) => [
  { label: t('expenseSubmission.VoucherStatusOptions.needsreview'), value: 'needs_review' },
  { label: t('expenseSubmission.VoucherStatusOptions.submitted'), value: 'submitted' },
  { label: t('expenseSubmission.VoucherStatusOptions.approved'), value: 'approved' },
  { label: t('expenseSubmission.VoucherStatusOptions.rejected'), value: 'rejected' },
  { label: t('expenseSubmission.VoucherStatusOptions.sentBack'), value: 'sent_back' },
];
export const ApprovervoucherStatusOptions = [
  { label: 'Submitted', value: 'submitted' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Sent Back', value: 'sent_back' },
];

export const tripStatusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Not Submitted', value: 'D' },
  { label: 'Submitted', value: 'S' },
  { label: 'Approved', value: 'A' },
  { label: 'Rejected', value: 'R' },
  { label: 'Sent Back', value: 'B' },
  { label: 'Partial', value: 'P' },
];


export const currencyOptions = [
  { value: 'INR', label: 'INR' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' }
];

export const statusMap: Record<string, string> = {
  W: 'In Process',
  S: 'In Process',
  A: 'Approved',
  R: 'Rejected',
  Q: 'Query',
  P: 'Partial',
};

export const statusMap1: Record<string, string> = {
  W: 'In Process',
  S: 'Submitted',
  A: 'Approved',
  R: 'Rejected',
  Q: 'Query',
  P: 'Partial',
  0: 'All',
};

export const approverStatusMap: Record<string, string> = {
  S: 'Submitted',
  A: 'Approved',
  R: 'Rejected',
  Q: 'Queried',
  B: 'Sent Back',
  C: 'Replied',
  X: "Recalled"
};

export const fieldConfig = {
  expense_type_id: { visible: true, required: true },
  total_amount: { visible: true, required: true },
  sgst_amount: { visible: true, required: false },
  cgst_amount: { visible: true, required: false },
  merchant_name: { visible: true, required: false },
  city_name: { visible: true, required: false },
  payment_mode: { visible: true, required: false },
  currency: { visible: true, required: false },
  claimed_amount: { visible: true, required: true },
  invoice_no: { visible: true, required: false },
  approved_amount: { visible: true, required: false },
  invoice_date: { visible: true, required: true },
}


export const invoiceDateRange = {
  minDate: new Date(2025, 3, 1),
  maxDate: new Date(), // Today
  errorMessage: "Please select a date between April 1, 2025 and Present Date"
};

export const dateFormat = 'yyyy-MM-dd';


export const createBlankVoucherData = (): VoucherExtractedData => ({
  voucher_id: 0,
  employee_id: Number.parseInt(authService.getEmployeeId() || "0", 10),
  merchant_name: '',
  invoice_no: '',
  invoice_date: '1900-01-01',
  invoice_type: null,
  total_pax: null,
  total_amount: '',
  payment_mode: null,
  file_name: '',
  file_image: '',
  hash_text: '',
  single_expense: null,
  trip_id: null,
  invoice_type_voucher_id: 0,
  service_breakage: [],
  liquor_items: [],
  guest_name: '',
  check_in_date: '',
  check_out_date: '',
  accommodation_category: null,
  guest_company_name: '',
  guest_company_gst_no: '',
  vendor_company_gst_no: '',
  pincode: '',
  city: '',
  state: '',
  amount: '',
  gst_amount: '',
  cgst_amount: '',
  sgst_amount: '',
  contains_liquor: '',
  from_location: '',
  to_location: '',
  distance: '',
  departure_date: '',
  departure_time: '',
  arrival_date: '',
  arrival_time: '',
  intra_inter_city: '',
  voucher_particulars: null,
  total_days_stayed: '',
  currency: '',
  total_amount_format: '',
  date_format: 0,
  checkin_date_format: 0,
  checkout_date_format: 0,
  gst_format: '',
  sgst_format: '',
  cgst_format: '',
  departure_date_format: '',
  arrival_date_format: '',
  status: '',
  is_duplicate: '',
  allow: '',
  is_deleted: '',
  trip_name: '',
  no_of_hours: '',
  mode_of_travel: null,
  travel_class: null,
  vehicle_fuel_type: null,
  vehicle_type: null,
  cab_type: null,
  claimed_amount: '',
  expense_type_id: null,
  is_submitted: '',
  remarks: null,
  duplicate_from_draft_voucher: false,
  duplicate_from_submitted_voucher: false,
  updated_on: '',
  employee_name: '',
  duplicate_group_draft_vouchers: [],
  duplicate_group_submitted_vouchers: [],
  expense_status: '',
  is_manual: "Y",
  advance_amount: null,
  old_claimed_amount: null,
  task_id: null,
  eligibility_type_id: 1,
  approved_amount: null
}) as unknown as VoucherExtractedData;

export const SUPERADMINTENANTID = {
  ADMIN: "ADMIN",
  // Add other roles here if needed
};


export const ROLE_CONFIG = {
  highlightDisabledRoles: [1], // or numeric: [1, 2]
};