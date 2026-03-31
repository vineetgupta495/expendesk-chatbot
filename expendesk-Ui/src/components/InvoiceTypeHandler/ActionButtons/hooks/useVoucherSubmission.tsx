import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import { useVoucherValidation } from './useVoucherValidation';
import { VoucherSaveService } from '../service/VoucherSaveService';
import { TripData } from '../../../../intefaces/TripDataInterface';

export const useVoucherSubmission = (
  currentData: VoucherExtractedData[],
  DateRangeConfig: DateRangeConfig,
  onAlert: (type: 'success' | 'error', message: string) => void,
  onEligibilityCheckResponse?: (response: any) => void,
  tripData?: TripData
) => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { validateAllVouchers } = useVoucherValidation(currentData, DateRangeConfig);
  const [storedEligibilityResponse, setStoredEligibilityResponse] = useState<any>(null);

  const checkEligibilityAndPrepare = async (): Promise<{
    shouldShowDialog: boolean; processedVouchers?: VoucherExtractedData[];
    draftresultArray?: VoucherExtractedData[];
    draftResponse?: { index: number; data: VoucherExtractedData }[];
  }> => {
    setIsLoading(true);

    try {
      const validationErrors = validateAllVouchers();

      if (validationErrors.length > 0) {
        let errorMessage = 'Validation errors found:\n';
        validationErrors.forEach(error => {
          errorMessage += `\nVoucher ${error.voucherNumber}:\n- ${error.issues.join('\n- ')}`;
        });
        onAlert('error', errorMessage);
        return { shouldShowDialog: false };
      }

      const processedVouchers = currentData
        .filter(item => item.is_submitted !== "Y")
        .map(item => {
          const processedServiceItems = item.service_breakage?.map(serviceItem => ({
            ...serviceItem,
            is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted
          })) || [];

          const processedLiquorItems = item.liquor_items?.map(liquorItem => ({
            ...liquorItem,
            is_deleted: "N"
          })) || [];

          return {
            ...item,
            is_deleted: "N",
            liquor_items: processedLiquorItems,
            service_breakage: processedServiceItems
          };
        });

      if (processedVouchers.length === 0) {
        onAlert('success', 'All vouchers are already submitted, nothing to save.');
        return { shouldShowDialog: false };
      }

      const saveService = new VoucherSaveService(onAlert, onEligibilityCheckResponse);

      const draftsSaved = await saveService.saveUnsubmittedDrafts(currentData, true);
      if (!draftsSaved) {
        return { shouldShowDialog: false };
      }
      let draftresultArray: VoucherExtractedData[] = [];
      let draftResponse: { index: number; data: VoucherExtractedData }[] = [];

      if (draftsSaved && typeof draftsSaved === "object" && "responses" in draftsSaved) {
        draftResponse = draftsSaved.responses;

        draftResponse.forEach(item => {
          draftresultArray[item.index] = item.data;
        });

      }
      const processedVouchers1 = draftresultArray.map(item => {
        const processedServiceItems = item.service_breakage?.map(serviceItem => ({
          ...serviceItem,
          is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted
        })) || [];

        const processedLiquorItems = item.liquor_items?.map(liquorItem => ({
          ...liquorItem,
          is_deleted: "N"
        })) || [];

        return {
          ...item,
          is_deleted: "N",
          liquor_items: processedLiquorItems,
          service_breakage: processedServiceItems
        };
      });
      const { success, hasIneligible, eligibilityResponse } = await saveService.performEligibilityCheck(processedVouchers1);
      if (!success) return { shouldShowDialog: false };

      setStoredEligibilityResponse(eligibilityResponse?.data);

      if (hasIneligible) {
        return { shouldShowDialog: false, draftresultArray, draftResponse }; // early exit, no dialog shown
      }

      return {
        shouldShowDialog: true,
        processedVouchers,
        draftresultArray,
        draftResponse

      };

    } catch (error) {
      onAlert('error', 'Error occurred while checking eligibility');
      return { shouldShowDialog: false };
    } finally {
      setIsLoading(false);
    }
  };


  const saveVouchers = async () => {
    setIsLoading(true);

    try {

      const saveService = new VoucherSaveService(onAlert, onEligibilityCheckResponse);

      const processedVouchers = currentData
        .filter(item => item.is_submitted !== "Y")
        .map(item => {
          const processedServiceItems = item.service_breakage?.map(serviceItem => ({
            ...serviceItem,
            is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted
          })) || [];

          const processedLiquorItems = item.liquor_items?.map(liquorItem => ({
            ...liquorItem,
            is_deleted: "N"
          })) || [];

          return {
            ...item,
            is_deleted: "N",
            liquor_items: processedLiquorItems,
            service_breakage: processedServiceItems,
            invoice_type: item.expense_type_id === 1 ? "Hotel" : item.invoice_type,
          };
        });

      const consolidationList = (storedEligibilityResponse || []).map((item: any) => ({
        consolidation_date: item.consolidation_date,
        expense_type_id: item.expense_type_id,
        remarks: ""
      }));

      // Construct final DTO
      const payload = {
        is_trip: tripData ? 'Y' : 'N',
        trip_remarks: "",
        voucher_list: processedVouchers,
        consolidation_list: consolidationList
      };
      console.log("payload", payload)
      // Proceed with saving vouchers (all eligible)
      const saveSuccess = await saveService.saveVouchers(payload);

      if (saveSuccess) {
        const savedCount = processedVouchers.length;
        if (savedCount == 1) {
          onAlert('success', `Voucher saved successfully!`);
        }
        else {
          onAlert('success', `All ${savedCount} Vouchers saved successfully!`);
        }

        setTimeout(() => {
          navigate('/dashboard/expense/progress');
        }, 1500); // 1.5 second delay so the alert shows briefly
      }

    } catch (error) {
      onAlert('error', 'Error occurred while saving vouchers');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    checkEligibilityAndPrepare,
    saveVouchers,
    isLoading,

  };
};