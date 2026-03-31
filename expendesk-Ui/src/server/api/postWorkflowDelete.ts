import { httpService } from "../../services/httpService";
import { POST_DELETE_WPRKFLOW } from "../../constant";

const PostWorkflowDelete= (payload: any) => {
  return httpService.post(POST_DELETE_WPRKFLOW,payload);
};

export { PostWorkflowDelete };