import { httpService } from "../../services/httpService";
import { POST_WORKFLOW_PER_DM_URL } from "../../constant";

const PostWorkflowPerDm = (payload: any) => {
  return httpService.post(POST_WORKFLOW_PER_DM_URL,payload);
};

export { PostWorkflowPerDm };