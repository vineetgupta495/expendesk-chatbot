import { httpService } from "../../services/httpService";
import { POST_WORKFLOW_ACTION_URL } from "../../constant";

const PostWorkflowAction = (payload: any) => {
  return httpService.post(POST_WORKFLOW_ACTION_URL,payload);
};

export { PostWorkflowAction };


