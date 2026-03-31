import { httpService } from "../../services/httpService";
import { POST_UPDATE_WORKFLOW } from "../../constant";

const PostWorkflowUpdate= (payload: any) => {
  return httpService.post(POST_UPDATE_WORKFLOW,payload);
};

export { PostWorkflowUpdate };