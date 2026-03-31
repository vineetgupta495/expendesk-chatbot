import { httpService } from "../../services/httpService";
import { POST_CREATE_RULES } from "../../constant";

const PostCreateRules = (payload: any) => {
  return httpService.post(POST_CREATE_RULES,payload);
};

export { PostCreateRules };