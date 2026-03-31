import { useState, useCallback } from "react";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";
import { TripData } from "../../../intefaces/TripDataInterface";
import { useVoucherValidation } from "../ActionButtons/hooks/useVoucherValidation";
import { createBlankVoucherData } from "../../../config";
import { useVoucherCount } from "../../../layouts/hooks/useVoucherCount";


interface UseVoucherOperationsProps {
  currentData: VoucherExtractedData[];
  setCurrentData: (data: VoucherExtractedData[] | ((prev: VoucherExtractedData[]) => VoucherExtractedData[])) => void;
  filteredData: VoucherExtractedData[];
  setFilteredData: (data: VoucherExtractedData[]) => void; // Assumes this expects a direct array
  isFiltered: boolean;
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  currentFormData: VoucherExtractedData | null;
  setCurrentFormData: (data: VoucherExtractedData | null) => void;
  tripId?: number;
  tripData?: TripData;
  handleAlert: (type: 'success' | 'error', message: string) => void;
  setIsValidationDialogOpen: (open: boolean) => void;
  DateRangeConfig: any; // Add this prop if not present, for validation
}

export const useVoucherOperations = ({
  currentData,
  setCurrentData,
  filteredData,
  setFilteredData,
  isFiltered,
  currentIndex,
  setCurrentIndex,
  currentFormData,
  setCurrentFormData,
  tripId,
  tripData,
  handleAlert,
  setIsValidationDialogOpen,
  
  DateRangeConfig, // Add this
}: UseVoucherOperationsProps) => {
  const [sendBackClaimed, setSendBackClaimed] = useState(currentData?.[0]?.claimed_amount || "");
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({ open: false, type: 'success', message: '' });

  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
const { data: voucherCount } = useVoucherCount();
  // const maxWithoutBill = Number(localStorage.getItem("maxWithoutBill") || 0);
  // const parsedWithoutBillCount = Number(localStorage.getItem("trialWithoutBillVoucherCount") || 0);

  // Use validation hook
  // const { checkValidation } = useVoucherValidation(currentData, DateRangeConfig);

  const handleClaimedAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSendBackClaimed(e.target.value);
  }, []);

  const handleVoucherSaved = useCallback(
    (voucherId: number) => {
      setCurrentData((prev: VoucherExtractedData[]) => {
        const filtered = prev.filter(item => item.voucher_id !== voucherId);
        if (currentIndex >= filtered.length) {
          setCurrentIndex(Math.max(0, filtered.length - 1));
        }
        return filtered;
      });
    },
    [setCurrentData, currentIndex, setCurrentIndex]
  );

  const handleFormDataChange = useCallback(
    (updatedData: VoucherExtractedData) => {
      // Clean service_breakage array if it exists and is not empty
      if (Array.isArray(updatedData.service_breakage) && updatedData.service_breakage.length > 0) {
        updatedData.service_breakage = updatedData.service_breakage.filter(service =>
          !(service.bill_type === "" && service.item_date === "" && service.amount === "0")
        );
      }
      // Update currentData
      setCurrentData((prev: VoucherExtractedData[]) =>
        prev.map(item =>
          item.voucher_id === updatedData.voucher_id ? updatedData : item
        )
      );
      // Update filteredData
      setFilteredData(filteredData.map(item =>
        item.voucher_id === updatedData.voucher_id ? updatedData : item
      ));
      // Removed real-time validation to avoid alerts on date changes; validation now only on submit
      setCurrentFormData(updatedData);
    },
    [setCurrentData, setFilteredData, setCurrentFormData, currentData, filteredData]
  );

  const handleDataUpdate = useCallback(
    (updatedData: VoucherExtractedData[]) => {
      setCurrentData(updatedData);
      if (isFiltered) {
        const newFilteredData = updatedData.filter(item =>
          filteredData.some(filtered => filtered.voucher_id === item.voucher_id)
        );
        setFilteredData(newFilteredData);
      } else {
        setFilteredData(updatedData);
      }
      if (currentIndex >= updatedData.length && updatedData.length > 0) {
        setCurrentIndex(updatedData.length - 1);
      }
    },
    [setCurrentData, isFiltered, filteredData, setFilteredData, currentIndex, setCurrentIndex]
  );

  const updateCurrentDataWithDrafts = useCallback(
    (prevData: VoucherExtractedData[], responses: { index: number; data: Partial<VoucherExtractedData> }[]) => {
      const updatedData = [...prevData];
      responses.forEach(({ index, data }) => {
        if (index >= 0 && index < updatedData.length) {
          updatedData[index] = { ...updatedData[index], ...data };
        }
      });
      return updatedData;
    },
    []
  );

  const handleWithoutInvoiceExpenses = useCallback(() => {
    // 🚨 LIMIT CHECK
    // if (parsedWithoutBillCount > maxWithoutBill) {
    //   setAlert({
    //     open: true,
    //     type: "error",
    //     message: "Your with bill invoice upload limit is exceeded.",
    //   });
    //   return;
    // }

    // if (parsedWithoutBillCount >= maxWithoutBill) {
    //   setLimitDialogOpen(true);
    //   return;
    // }

 // ✅ Always read fresh from localStorage — never use stale closure values
  const currentCount = voucherCount?.withoutBillCount ?? 0;
  const maxAllowed = Number(localStorage.getItem("maxWithoutBill") || 0);
 // const freshMax = Number(localStorage.getItem("maxWithoutBill") || 0);
  const freshCount = Number(localStorage.getItem("trialWithoutBillVoucherCount") || 0);
  if (currentCount >= maxAllowed) {
    setLimitDialogOpen(true);
    return;
  }
  // if (freshCount >= freshMax) {
  //   setLimitDialogOpen(true);
  //   return;
  // }
    const blankVoucher = createBlankVoucherData();
    const existingNegativeIds = currentData
      .filter(item => item.voucher_id <= 0)
      .map(item => item.voucher_id);
    const nextNegativeId = existingNegativeIds.length > 0
      ? Math.min(...existingNegativeIds) - 1
      : -1;


    const countexistingNegativeIds = existingNegativeIds.length;
    console.log("Existing", existingNegativeIds)
    console.log("Existing1", nextNegativeId)
    console.log("Existing2", countexistingNegativeIds)

    // ✅ Update remaining count for header
    // const remainingWithoutBillLimit = maxWithoutBill - 1;
    // console.log("Remaining Without Bill Limit:", remainingWithoutBillLimit);
    // localStorage.setItem("maxWithoutBill", String(remainingWithoutBillLimit));

    // const newCount = parsedWithoutBillCount + 1;

    // localStorage.setItem(
    //   "trialWithoutBillVoucherCount",
    //   String(newCount)
    // );

    // window.dispatchEvent(new Event("voucherCountUpdated"));

    blankVoucher.voucher_id = nextNegativeId;
    if (tripId) {
      blankVoucher.trip_id = tripId;
      if (tripData?.eligibility_type_id != null) {
        blankVoucher.eligibility_type_id = tripData.eligibility_type_id;
      }
    }
    const updatedData = [...currentData, blankVoucher];
    setCurrentData(updatedData);
    if (isFiltered) {
      const updatedFilteredData = [...filteredData, blankVoucher];
      setFilteredData(updatedFilteredData);
      setCurrentIndex(updatedFilteredData.length - 1);
    } else {
      setFilteredData(updatedData);
      setCurrentIndex(updatedData.length - 1);
    }
    setCurrentFormData(blankVoucher);
    handleAlert('success', 'New without invoice expense entry created');
  }, [currentData, setCurrentData, filteredData, setFilteredData, isFiltered, setCurrentIndex, setCurrentFormData, tripId, tripData, handleAlert,voucherCount]);

  return {
    sendBackClaimed,
    setSendBackClaimed,
    handleClaimedAmountChange,
    handleVoucherSaved,
    handleFormDataChange,
    handleDataUpdate,
    handleWithoutInvoiceExpenses,
    updateCurrentDataWithDrafts,
    limitDialogOpen,
    setLimitDialogOpen
  };
};
