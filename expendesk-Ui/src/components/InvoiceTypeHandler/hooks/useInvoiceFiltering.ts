import { useState, useCallback, useEffect, Dispatch, SetStateAction } from 'react';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface';
import { InvoiceFIlter } from '../../../intefaces/InvoiceDateCategoryFilterInterface';

export const useInvoiceFiltering = (
  stateData: VoucherExtractedData[]
) => {
  const [filteredData, setFilteredData] = useState<VoucherExtractedData[]>(stateData);
  const [isFiltered, setIsFiltered] = useState(false);
  const [filterCriteria, setFilterCriteria] = useState<{ criteria: InvoiceFIlter }>({
    criteria: {} as InvoiceFIlter
  });

  // Sync filteredData when source data changes
  useEffect(() => {
    setFilteredData(stateData);
    setIsFiltered(false);
  }, [stateData]);

  const handleFilterCriteriaChange = useCallback((criteria: InvoiceFIlter) => {
    setFilterCriteria({ criteria });
  }, []);

  // Filter using selected vouchers (from validation dialog, etc.)
  const filterByVouchers = useCallback(
    (
      currentData: VoucherExtractedData[],
      vouchers: VoucherExtractedData[]
    ) => {
      if (vouchers.length > 0) {
        const filtered = currentData.filter(item =>
          vouchers.some(voucher => voucher.voucher_id === item.voucher_id)
        );
        setFilteredData(filtered);
        setIsFiltered(true);
      } else {
        setFilteredData(currentData);
        setIsFiltered(false);
      }
    },
    []
  );

  // Clear all filters
  const handleClearFilter = useCallback((currentData: VoucherExtractedData[]) => {
    setFilteredData(currentData);
    setIsFiltered(false);
  }, []);

  // Apply search result
  const handleSearchResponse = useCallback((response: VoucherExtractedData[]) => {
    setFilteredData(response);
    setIsFiltered(true);
  }, []);

  return {
    filteredData,
    setFilteredData: setFilteredData as Dispatch<SetStateAction<VoucherExtractedData[]>>,
    isFiltered,
    setIsFiltered,
    filterCriteria,
    handleFilterCriteriaChange,
    filterByVouchers,
    handleClearFilter,
    handleSearchResponse
  };
};
