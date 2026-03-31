export interface ApprovePayload {
  consolidation_list: any[];
  voucher_short_list: any[];
}

export interface AlertState {
  open: boolean;
  type: "success" | "error";
  message: string;
}

export interface InlineApproveRejectProps {
  defaultAmount: number;
  selectedRow: any;
  index: number;
  isApproved?: boolean;
  markAsApproved: (index: number) => void;
  onApprove?: (payload: ApprovePayload) => void;
  onRejectSubmit?: (reason: string) => void;
  consolidatedList?: any[];
  setOpenVoucherModal?: (val: boolean) => void;
  fetchTrips?: () => void;
  fetchInvoiceGroups?: () => void;
  category?: string;
  fromNonTrip?: boolean;
  selecedData?: any[];
  selectedIndex?: number;
  setSelectedIndex?: (index: number) => void;
  voucherList?: any[];
  from_consolidation?: boolean;
  comparisonResult?: any;
  matchedVoucherList?: any[];
  onApproveSuccess?:any,
  fetchEligibility?:any
}
