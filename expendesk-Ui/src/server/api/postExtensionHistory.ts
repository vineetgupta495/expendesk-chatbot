import { httpService } from "../../services/httpService";
import { POST_EXTENSION_HISTORY_URL } from "../../constant";

const PostExtensionHistory = (payload: { client_id: number }) => {
  return httpService.post(POST_EXTENSION_HISTORY_URL, payload);
};

export { PostExtensionHistory };