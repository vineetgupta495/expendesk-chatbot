import { httpService } from "../../services/httpService";
import { POST_ELIGIBILITY_CHECK_APPROVER_URL } from "../../constant";

const PostEligibilityCheckApprover = (payload: any) => {
  return httpService.post(POST_ELIGIBILITY_CHECK_APPROVER_URL,payload);
};

export { PostEligibilityCheckApprover };