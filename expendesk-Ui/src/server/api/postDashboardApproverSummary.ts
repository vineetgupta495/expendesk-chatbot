import { httpService } from "../../services/httpService";
import { POST_DASHBOARD_APPROVER_SUMMARY_URL } from "../../constant";

const PostDashboardApproverSummary = (payload: any) => {
  return httpService.post(POST_DASHBOARD_APPROVER_SUMMARY_URL,payload);
};

export { PostDashboardApproverSummary };