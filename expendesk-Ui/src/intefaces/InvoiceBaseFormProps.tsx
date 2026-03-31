import { QueryItem } from "../pages/Dashboard/components/QueryViewer";
import { DateRangeConfig } from "./DateRangeInterface";
import { VoucherExtractedData } from "./InvoiceTypeInterface";

export interface InvoiceBaseFormProps {
  data: VoucherExtractedData;
  isComingFromReviewed?: boolean;
  onVoucherSaved?: (voucherId: number) => void;
  onFormDataChange?: (updatedData: VoucherExtractedData) => void;
  DateRangeConfig: DateRangeConfig;
  from?: "ApprovervoucherView" | "other";
  fromSentBack?: boolean;
  showBasicFieldsOnly?: boolean;
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  fromApprover?: boolean;
  fromApproverSentBack?: boolean;
  sendBackClaimed?: any;
  handleClaimedAmountChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  currentComparisonResult?:any
}
