import { useState, useEffect } from 'react';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface'; // Adjust path as needed

export const useInvoiceNavigation = (filteredData: VoucherExtractedData[]) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentFormData, setCurrentFormData] = useState<VoucherExtractedData | null>(null);

  useEffect(() => {
    if (filteredData.length === 0) {
      setCurrentFormData(null);
      setCurrentIndex(0);
      return;
    }
    // Only adjust currentIndex if it's out of bounds (e.g., after deletions or initial load)
    if (currentIndex >= filteredData.length) {
      setCurrentIndex(filteredData.length - 1);
    }
    // Update currentFormData to match the current index
    setCurrentFormData(filteredData[currentIndex]);
  }, [filteredData, currentIndex]); // Added currentIndex to dependencies for proper syncing

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < filteredData.length - 1 ? prev + 1 : prev));
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  return {
    currentIndex,
    setCurrentIndex,
    currentFormData,
    setCurrentFormData,
    handleNext,
    handlePrevious,
  };
};