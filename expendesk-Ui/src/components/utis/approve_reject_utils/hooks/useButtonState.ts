import { useMemo } from "react";

export const useButtonState = (
  isApproved: boolean,
  selecedData: any,
  from_consolidation: boolean
) => {
  const isButtonDisabled = useMemo(() => {
    if (isApproved) return true;

    const statusCheck = Array.isArray(selecedData) ? selecedData[0] : selecedData;
    if (!statusCheck) return false;

    const statusField = from_consolidation ? 'expense_status' : 'action_type';
    return statusCheck[statusField] !== "S";
  }, [isApproved, selecedData, from_consolidation]);

  return { isButtonDisabled };
};