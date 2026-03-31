import { httpService } from "../../services/httpService";
import { POST_CREATE_WORKFLOW } from "../../constant";

const PostWorkflowCreate= (payload: any) => {
  return httpService.post(POST_CREATE_WORKFLOW,payload);
};

export { PostWorkflowCreate };