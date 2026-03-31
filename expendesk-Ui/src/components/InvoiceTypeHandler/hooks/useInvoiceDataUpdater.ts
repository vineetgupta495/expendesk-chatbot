import { useState, useEffect, useCallback } from 'react';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface';

export const useInvoiceDataUpdater = (
  stateData: VoucherExtractedData[],
  isFiltered: boolean,
  filteredData: VoucherExtractedData[],
  setFilteredData: React.Dispatch<React.SetStateAction<VoucherExtractedData[]>>,
  currentFormData: VoucherExtractedData | null,
  setCurrentFormData: (data: VoucherExtractedData) => void
) => {
  const [currentData, setCurrentData] = useState(stateData);

  useEffect(() => {
    setCurrentData(stateData);
  }, [stateData]);

  const updateCurrentDataWithDrafts = useCallback((
    prevData: VoucherExtractedData[],
    responses: { index: number; data: Partial<VoucherExtractedData> }[]
  ): VoucherExtractedData[] => {
    const updatedData = [...prevData];
    responses.forEach(({ index, data }) => {
      if (index >= 0 && index < updatedData.length) {
        updatedData[index] = { ...updatedData[index], ...data };
      }
    });
    return updatedData;
  }, []);

  const handleDataUpdate = useCallback((updatedData: VoucherExtractedData[]) => {
    setCurrentData(updatedData);

    if (isFiltered) {
      const newFilteredData = updatedData.filter(item =>
        filteredData.some(filtered => filtered.voucher_id === item.voucher_id)
      );
      setFilteredData(newFilteredData);
    } else {
      setFilteredData(updatedData);
    }
  }, [isFiltered, filteredData, setFilteredData]);
const clone = (obj: any) => JSON.parse(JSON.stringify(obj));

const handleFormDataChange = useCallback((updatedData: VoucherExtractedData) => {
  console.log('Updating form data:', updatedData); // Debug log
  const safeData = clone(updatedData);   // ⬅️ deep clone before saving

  if (Array.isArray(safeData.service_breakage) && safeData.service_breakage.length > 0) {
    safeData.service_breakage = safeData.service_breakage.filter((service : any) =>
      !(service.bill_type === "" && service.item_date === "" && service.amount === "0")
    );
  }

  setCurrentData(prev => prev.map(item =>
    item.voucher_id === safeData.voucher_id ? safeData : item
  ));

  setFilteredData(prev => prev.map(item =>
    item.voucher_id === safeData.voucher_id ? safeData : item
  ));

  setCurrentFormData(safeData);
}, [setFilteredData, setCurrentFormData]);

  const handleVoucherSaved = useCallback((voucherId: number) => {
    setCurrentData(prev => prev.filter(item => item.voucher_id !== voucherId));
  }, []);

  const handleDraftSaved = useCallback((responses: any) => {
    const updatedData = updateCurrentDataWithDrafts(currentData, responses);
    setCurrentData(updatedData);

    if (isFiltered) {
      const newFilteredData = updatedData.filter(item =>
        filteredData.some(filtered => filtered.voucher_id === item.voucher_id)
      );
      setFilteredData(newFilteredData);
    } else {
      setFilteredData(updatedData);
    }

    if (currentFormData) {
      const updatedCurrentForm = updatedData.find(item =>
        item.voucher_id === currentFormData.voucher_id
      );
      if (updatedCurrentForm) {
        // setCurrentFormData(updatedCurrentForm);
        setCurrentFormData(JSON.parse(JSON.stringify(updatedCurrentForm)));
      }
    }
  }, [currentData, isFiltered, filteredData, currentFormData, updateCurrentDataWithDrafts, setFilteredData, setCurrentFormData]);

  return {
    currentData,
    setCurrentData,
    updateCurrentDataWithDrafts,
    handleDataUpdate,
    handleFormDataChange,
    handleVoucherSaved,
    handleDraftSaved
  };
};