import { POST_UPDATE_TIER_URL } from "../../constant";
import { httpService } from "../../services/httpService";


const PostUpdateTier = (payload: any) => {
  return httpService.post(POST_UPDATE_TIER_URL,payload);
};

export { PostUpdateTier };