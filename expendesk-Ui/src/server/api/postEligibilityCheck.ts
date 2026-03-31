import { httpService } from "../../services/httpService";
import { POST_ELIGIBILITY_CHECK_URL } from "../../constant";

const PostEligibilityCheck = (payload: any) => {
  return httpService.post(POST_ELIGIBILITY_CHECK_URL,payload);
};

export { PostEligibilityCheck };