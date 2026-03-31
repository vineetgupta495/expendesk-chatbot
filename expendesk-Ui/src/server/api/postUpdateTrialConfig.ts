import { httpService } from "../../services/httpService";
import { POST_UPDATE_TRIAL_CONFIG_URL } from "../../constant";

const PostUpdateTrialConfig = (payload: any) => {
  return httpService.post(POST_UPDATE_TRIAL_CONFIG_URL, payload);
};

export { PostUpdateTrialConfig };