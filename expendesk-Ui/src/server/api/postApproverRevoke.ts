import { httpService } from "../../services/httpService";
import { POST_APPROVER_REVOKE_URL } from "../../constant";

const PostApproverRevoke = (payload: any) => {
  return httpService.post(POST_APPROVER_REVOKE_URL,payload);
};

export { PostApproverRevoke };