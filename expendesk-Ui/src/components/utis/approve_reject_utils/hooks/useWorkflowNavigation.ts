import { useCallback } from "react";

export const useWorkflowNavigation = (
  selectedIndex: number | undefined,
  setSelectedIndex: ((index: number) => void) | undefined,
  voucherList: any[],
  setOpenVoucherModal: ((val: boolean) => void) | undefined,
  fetchTrips: (() => void) | undefined,
  markAsApproved: (index: number) => void,
  index: number
) => {
  const handleNavigation = useCallback(() => {
    if (
      typeof setSelectedIndex === "function" &&
      typeof selectedIndex === "number" &&
      Array.isArray(voucherList)
    ) {
      if (selectedIndex + 1 === voucherList.length) {
        setTimeout(() => {
          setOpenVoucherModal?.(false);
          fetchTrips?.();
        }, 100);
      } else {
        setSelectedIndex(selectedIndex + 1);
        fetchTrips?.();
      }
      markAsApproved(index);
    }
  }, [setSelectedIndex, selectedIndex, voucherList, setOpenVoucherModal, fetchTrips, markAsApproved, index]);

  return { handleNavigation };
};
