// hooks/useVoucherCount.ts
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GetVoucherCount } from "../../server/api/getTrialVoucherCount";

export interface VoucherCountData {
  withBillCount: number;
  withoutBillCount: number;
}

export const VOUCHER_COUNT_KEY = ["voucherCount"] as const;

export const useVoucherCount = () => {
  return useQuery<VoucherCountData>({
    queryKey: VOUCHER_COUNT_KEY,
    queryFn: async () => {
      const response = await GetVoucherCount();
      return response.data as VoucherCountData; // ← unwrap Axios wrapper
    },
    staleTime: 30_000,
    enabled: !!localStorage.getItem("token"),
  });
};

// separate hook just for invalidation — used after save/draft/submit
export const useInvalidateVoucherCount = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: VOUCHER_COUNT_KEY });
};