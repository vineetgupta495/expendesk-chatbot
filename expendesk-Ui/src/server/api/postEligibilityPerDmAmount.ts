import { httpService } from "../../services/httpService";
import { POST_ELIGIBILITY_PER_DM_AMOUNT_URL } from "../../constant";

const PostEligibilityPerDMAmount = (payload: any) => {
  return httpService.post(POST_ELIGIBILITY_PER_DM_AMOUNT_URL,payload);
};

export { PostEligibilityPerDMAmount };