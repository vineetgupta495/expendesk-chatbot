import { httpService } from "../../services/httpService";
import { POST_REVOKE_TRIAL_SUSPENSION_URL } from "../../constant";

const PostRevokeTrialSuspension = (payload: any) => {
  return httpService.post(POST_REVOKE_TRIAL_SUSPENSION_URL, payload);
};

export { PostRevokeTrialSuspension };