import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { SaveVoucher } from "../../../../server/api/finalSaveApiCall";
import { PostEligibilityCheck } from "../../../../server/api/postEligibilityCheck";
import { SaveAsDraft } from "../../../../server/api/saveAsDraftAPICall";
import { PostResubmit } from "../../../../server/api/postResubmitApiCall";
import { PostRecallSubmit } from "../../../../server/api/PostRecallSubmit";

export class VoucherSaveService {
  private onAlert: (type: 'success' | 'error', message: string) => void;
  private onEligibilityCheckResponse?: (response: any) => void;

  constructor(
    onAlert: (type: 'success' | 'error', message: string) => void,
    onEligibilityCheckResponse?: (response: any) => void
  ) {
    this.onAlert = onAlert;
    this.onEligibilityCheckResponse = onEligibilityCheckResponse;
  }

  // --------------------
  // Main Draft Save
  // --------------------
  async saveUnsubmittedDrafts(
    vouchers: VoucherExtractedData[],
    collectResponses: boolean = false,
    isDeletedFlag: "N" | "Y" = "N"
  ): Promise<boolean | { success: boolean; responses: any[] }> {
    const responseList: { index: number; data: VoucherExtractedData }[] = [];

    for (let index = 0; index < vouchers.length; index++) {
      const item = this.prepareVoucherForDraft(vouchers[index], isDeletedFlag);

      if (item.is_submitted === "Y" && isDeletedFlag === "N") continue;

      const saved = await this.saveSingleDraft(item, index, responseList, collectResponses);
      if (!saved) return collectResponses ? { success: false, responses: responseList } : false;
    }

    const successMessage = this.buildDraftSuccessMessage(isDeletedFlag, responseList.length);
    this.onAlert('success', successMessage);

    return collectResponses ? { success: true, responses: responseList } : true;
  }

  // --------------------
  // Eligibility Check
  // --------------------
  async performEligibilityCheck(
    processedVouchers: VoucherExtractedData[],
    alwaysTriggerCallback: boolean = false
  ) {
    try {
      const eligibilityResponse = await PostEligibilityCheck(processedVouchers);

      if (eligibilityResponse.error || eligibilityResponse.status !== 200) {
        this.onAlert('error', `Eligibility check failed. Status: ${eligibilityResponse.status}`);
        return { success: false, hasIneligible: false };
      }

      const hasIneligible = Array.isArray(eligibilityResponse?.data)
        ? eligibilityResponse.data.some(item => item.eligible === false)
        : false;

      if ((hasIneligible || alwaysTriggerCallback) && this.onEligibilityCheckResponse) {
        this.onEligibilityCheckResponse(eligibilityResponse);
      }

      return { success: true, hasIneligible, eligibilityResponse };
    } catch (error) {
      this.onAlert('error', 'Error performing eligibility check');
      return { success: false, hasIneligible: false };
    }
  }

  // --------------------
  // Voucher Save / Resubmit / Recall
  // --------------------
  async saveVouchers(payload: {
    voucher_list: VoucherExtractedData[],
    consolidation_list: any[],
    trip_remarks?: string,
    is_trip?: string
  }, finalizeDrafts: boolean = true): Promise<boolean> {
    return this.processBulkSave(payload, SaveVoucher, finalizeDrafts);
  }

  async resaveVouchers(payload: {
    voucher_list: VoucherExtractedData[],
    consolidation_list: any[],
    trip_remarks?: string,
    is_trip?: string,
    is_resubmit?: string;
    query_id?: number;
    query_response?: string;
    task_id?: number;
    task_status?: string
  }, finalizeDrafts: boolean = true): Promise<boolean> {
    return this.processBulkSave(payload, PostResubmit, finalizeDrafts);
  }

  // ✅ NEW: Separate recall method that doesn't affect other functionality
  async recallSavedVouchers(payload: {
    voucher_list: VoucherExtractedData[],
    consolidation_list: any[],
    trip_remarks?: string,
    is_trip?: string,
    is_resubmit?: string,
    query_id?: number;
  }, finalizeDrafts: boolean = true): Promise<boolean> {
    const unsubmitted = payload.voucher_list.filter((v: VoucherExtractedData) => v.is_submitted !== "Y");

    if (!unsubmitted.length) return true;

    // ✅ For recall: DON'T change is_deleted, keep original values
    const processedVouchers = unsubmitted.map((item: VoucherExtractedData) => {
      const service_breakage = item.service_breakage?.map(s => ({
        ...s,
        is_deleted: s.is_deleted ?? "N"  // ✅ Keep original
      })) || [];

      const liquor_items = item.liquor_items?.map(l => ({
        ...l,
        is_deleted: l.is_deleted ?? "N"  // ✅ Keep original
      })) || [];

      return {
        ...item,
        expense_status: "S",  // Backend will change to "L"
        is_deleted: item.is_deleted ?? "N",  // ✅ Keep original is_deleted
        service_breakage,
        liquor_items,
        manual_entry: "N",
        draft_voucher_id: finalizeDrafts ? item.voucher_id : null,
        draft_finalization: finalizeDrafts ? "Y" : null,
        reason_deleted: item.reason_deleted  // ✅ Pass reason from frontend
      };
    });

    try {
      const response = await PostRecallSubmit({
        ...payload,
        voucher_list: processedVouchers,
        trip_remarks: payload.trip_remarks || ''
      });

      const isSuccess = !response.error && (!response.status || response.status === 200 || response.status === 201);

      if (!isSuccess) {
        this.onAlert('error', `Failed to recall vouchers (Status: ${response.status})`);
        return false;
      }
      return true;
    } catch {
      this.onAlert('error', 'Error recalling vouchers');
      return false;
    }
  }

  // --------------------
  // Helper: Single Draft Save
  // --------------------
  private async saveSingleDraft(
    item: VoucherExtractedData,
    index: number,
    responseList: { index: number; data: VoucherExtractedData }[],
    collectResponses: boolean
  ): Promise<boolean> {
    try {
      const saveResponse = await SaveAsDraft(item);

      if (collectResponses) {
        responseList.push({ index, data: saveResponse?.data || null });
      }

      if (saveResponse.error || saveResponse.status !== 201) {
        this.onAlert('error', `Failed to save draft for voucher ${index + 1} (Status: ${saveResponse.status})`);
        return false;
      }

      return true;

    } catch (error) {
      this.onAlert('error', 'Error saving vouchers in bulk');
      return false;
    }
  }

  // --------------------
  // Helper: Prepare Voucher
  // --------------------
  private prepareVoucherForDraft(item: VoucherExtractedData, isDeletedFlag: "N" | "Y"): VoucherExtractedData {
    const service_breakage = item.service_breakage?.map(s => ({
      ...s,
      is_deleted: s.is_deleted ?? isDeletedFlag
    })) || [];

    const liquor_items = item.liquor_items?.map(l => ({
      ...l,
      is_deleted: isDeletedFlag
    })) || [];

    const isNewManual = item.is_manual === "Y" && item.voucher_id <= 0;

    return {
      ...item,
      is_deleted: isDeletedFlag,
      service_breakage,
      liquor_items,
      voucher_id: isNewManual ? 0 : item.voucher_id,
      prev_expense_type_id: isNewManual ? null : item.prev_expense_type_id
    };
  }

  // --------------------
  // Helper: Build Success Message
  // --------------------
  private buildDraftSuccessMessage(isDeletedFlag: "N" | "Y", savedCount: number): string {
    if (isDeletedFlag === "Y") return 'Invoice deleted successfully!';
    return savedCount === 1 ? 'Draft saved successfully!' : `All ${savedCount} drafts saved successfully!`;
  }

  // --------------------
  // Helper: Bulk Save Logic (UNCHANGED - used by saveVouchers and resaveVouchers)
  // --------------------
  private async processBulkSave(
    payload: any,
    apiCall: (data: any) => Promise<any>,
    finalizeDrafts: boolean = true,
    markDeleted: boolean = false
  ): Promise<boolean> {
    const unsubmitted = payload.voucher_list.filter((v: VoucherExtractedData) => v.is_submitted !== "Y");

    if (!unsubmitted.length) return true;

    const processedVouchers = unsubmitted.map((item: VoucherExtractedData) => {
      const service_breakage = item.service_breakage?.map(s => ({ ...s, is_deleted: markDeleted ? "Y" : s.is_deleted ?? "N" })) || [];
      const liquor_items = item.liquor_items?.map(l => ({ ...l, is_deleted: markDeleted ? "Y" : "N" })) || [];

      return {
        ...item,
        expense_status: "S",
        is_deleted: markDeleted ? "Y" : "N",
        service_breakage,
        liquor_items,
        manual_entry: "N",
        draft_voucher_id: finalizeDrafts ? item.voucher_id : null,
        draft_finalization: finalizeDrafts ? "Y" : null
      };
    });

    try {
      const response = await apiCall({ ...payload, voucher_list: processedVouchers, trip_remarks: payload.trip_remarks || '' });
      if (response.error || (response.status && response.status !== 201)) {
        this.onAlert('error', `Failed to save vouchers in bulk (Status: ${response.status})`);
        return false;
      }
      return true;
    } catch {
      this.onAlert('error', 'Error saving vouchers in bulk');
      return false;
    }
  }
}