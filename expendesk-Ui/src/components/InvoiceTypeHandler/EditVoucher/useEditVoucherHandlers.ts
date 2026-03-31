import { useState } from "react";
import { VoucherSaveService } from "../ActionButtons/service/VoucherSaveService";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";

interface Voucher {
  invoice_date?: string;
  voucher_id?: string;
  liquor_items?: any[];
  service_breakage?: any[];
  is_submitted?: string;
  [key: string]: any;
}

interface DataItem {
  vouchers?: Voucher[];
  [key: string]: any;
}

export const useEditVoucherHandlers = (
  onAlert: (type: "success" | "error", message: string) => void,
  onEligibilityCheckResponse: (response: any, source: "submit" | "self") => void,
  onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void,
  onClose: () => void,
  source: "submit" | "self" | null
) => {
  const [isLoading, setIsLoading] = useState(false);

  const mergeVoucherData = (resultData: Voucher[], tableData: DataItem[]): Voucher[] => {
    const existingKeys = new Set<string>();
    const resultVouchers: Voucher[] = [...resultData];

    resultData.forEach((voucher) => {
      if (voucher.invoice_date || voucher.voucher_id) {
        const key = `${voucher.invoice_date || ""}-${voucher.voucher_id || ""}`;
        existingKeys.add(key);
      }
    });

    const unmatchedTableVouchers: Voucher[] = [];
    tableData.forEach((tableItem) => {
      if (tableItem.vouchers && Array.isArray(tableItem.vouchers)) {
        tableItem.vouchers.forEach((voucher) => {
          if (voucher.invoice_date || voucher.voucher_id) {
            const key = `${voucher.invoice_date || ""}-${voucher.voucher_id || ""}`;
            if (!existingKeys.has(key)) {
              unmatchedTableVouchers.push(voucher);
              existingKeys.add(key);
            }
          }
        });
      }
    });

    return [...resultVouchers, ...unmatchedTableVouchers];
  };

  const handleCheckEligibility = async (currentData: any) => {
    setIsLoading(true);
    try {
      const unsubmittedVouchers = currentData.filter((item: any) => item.is_submitted !== "Y");

      const voucherService = new VoucherSaveService(onAlert, (response: any) => {
        if (source) {
          onEligibilityCheckResponse(response, source);
        }
      });

      const draftsSaved = await voucherService.saveUnsubmittedDrafts(unsubmittedVouchers, true);
      if (!draftsSaved) return;

      let draftresultArray: VoucherExtractedData[] = [];
      let draftResponse: { index: number; data: VoucherExtractedData }[] = [];

      if (draftsSaved && typeof draftsSaved === "object" && "responses" in draftsSaved) {
        draftResponse = draftsSaved.responses;
        draftResponse.forEach((item) => {
          draftresultArray[item.index] = item.data;
        });
      }

      const processedVouchers = draftresultArray.map((item) => {
        const processedServiceItems =
          item.service_breakage?.map((serviceItem) => ({
            ...serviceItem,
            is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted,
          })) || [];

        const processedLiquorItems =
          item.liquor_items?.map((liquorItem) => ({
            ...liquorItem,
            is_deleted: "N",
          })) || [];

        return {
          ...item,
          is_deleted: "N",
          liquor_items: processedLiquorItems,
          service_breakage: processedServiceItems,
        };
      });

      if (processedVouchers.length === 0) {
        onAlert("success", "All vouchers are already submitted, nothing to check.");
        return;
      }

      const eligibilityResult = await voucherService.performEligibilityCheck(processedVouchers, true);

      if (eligibilityResult.success) {
        onAlert("success", "All vouchers checked successfully!");
        onDraftSaved?.(draftResponse);
      }
    } catch (error) {
      onAlert("error", "Error occurred while submitting vouchers");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAll = async (
    vouchers: VoucherExtractedData[],
    formDataList: any[],
    tableData: DataItem[]
  ) => {
    setIsLoading(true);

    const saveService = new VoucherSaveService(onAlert);

    const updatedVouchers = vouchers.map((v, i) => ({
      ...v,
      ...formDataList[i],
    }));

    try {
      const result = await saveService.saveUnsubmittedDrafts(updatedVouchers, true);
      if (result && typeof result === "object" && "responses" in result && onDraftSaved) {
        const resultData = result.responses.map((item: any) => item.data);
        const mergedVoucherData = mergeVoucherData(resultData, tableData);

        onDraftSaved(resultData);
        await handleCheckEligibility(mergedVoucherData);
      }
    } catch (error) {
      onAlert("error", "Error occurred while saving all vouchers");
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  return { isLoading, handleCheckEligibility, handleSaveAll };
};
