import { httpService } from "../../services/httpService";
import { POST_STOP_TRIAL_URL } from "../../constant";

const PostStopTrial = (payload: any) => {
  return httpService.post(POST_STOP_TRIAL_URL, payload);
};

export { PostStopTrial };