import { httpService } from "../../services/httpService";
import { POST_APPROVER_PREVIOUS_URL } from "../../constant";

const PostApproverPrevious = (payload: any) => {
  return httpService.post(POST_APPROVER_PREVIOUS_URL,payload);
};

export { PostApproverPrevious };