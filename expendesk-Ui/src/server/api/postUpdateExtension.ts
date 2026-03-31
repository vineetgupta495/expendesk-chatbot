import { httpService } from "../../services/httpService";
import { UPDATE_EXTENSION_URL } from "../../constant";

const PostUpdateExtension = (data: any) => {
  return httpService.post(UPDATE_EXTENSION_URL, data);
};

export { PostUpdateExtension };