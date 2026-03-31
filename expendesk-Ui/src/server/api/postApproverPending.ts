import { httpService } from "../../services/httpService";
import { POST_APPROVER_PENDING_URL } from "../../constant";

const PostApproverPending = (payload: any) => {
  return httpService.post(POST_APPROVER_PENDING_URL,payload);
};

export { PostApproverPending };