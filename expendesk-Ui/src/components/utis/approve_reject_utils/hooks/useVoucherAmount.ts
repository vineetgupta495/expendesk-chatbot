import { useState, useEffect, useMemo } from "react";

export const useVoucherAmount = (selectedRow: any) => {
  const [amount, setAmount] = useState<number>(0);

  const approvedAmount = useMemo(() => selectedRow?.approved_amount, [selectedRow]);
  const claimedAmount = useMemo(() => selectedRow?.claimed_amount || 0, [selectedRow]);

  useEffect(() => {
    if (!selectedRow) return;

    const isApprovedAmountEmpty = 
      approvedAmount === " " || 
      approvedAmount === "" || 
      approvedAmount == null || 
      approvedAmount === "0.00";

    const initialAmount = isApprovedAmountEmpty ? claimedAmount : approvedAmount;
    setAmount(initialAmount);
  }, [selectedRow, approvedAmount, claimedAmount]);

  return { amount, setAmount, approvedAmount, claimedAmount };
};