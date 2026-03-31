import { httpService } from "../../services/httpService";
import { POST_SUSPEND_TRIAL_URL } from "../../constant";

const PostSuspendTrial = (payload: any) => {
  return httpService.post(POST_SUSPEND_TRIAL_URL, payload);
};

export { PostSuspendTrial };