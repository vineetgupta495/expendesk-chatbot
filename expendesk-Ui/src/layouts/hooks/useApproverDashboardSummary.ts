// hooks/useApproverDashboardSummary.ts
import { useQuery } from "@tanstack/react-query";
import { PostDashboardApproverSummary } from "../../server/api/postDashboardApproverSummary";

export const useApproverDashboardSummary = (payload: any) => {
  return useQuery({
    queryKey: ["approverDashboardSummary", payload],
    queryFn: () => PostDashboardApproverSummary(payload),
    staleTime: 30 * 1000, // 30 seconds
  });
};
