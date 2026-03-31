import { httpService } from "../../services/httpService";
import { POST_APPROVER_REPORT_URL } from "../../constant";

const PostApproverReport = (payload: any) => {
  return httpService.post(POST_APPROVER_REPORT_URL,payload);
};

export { PostApproverReport };