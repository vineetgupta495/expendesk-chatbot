import { httpService } from "../../services/httpService";
import { EXTEND_TRIAL_URL } from "../../constant";

const PostExtendTrial = (data: any) => {
  return httpService.post(EXTEND_TRIAL_URL, data);
};

export { PostExtendTrial };