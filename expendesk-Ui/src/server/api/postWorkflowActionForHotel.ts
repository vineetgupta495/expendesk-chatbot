import { httpService } from "../../services/httpService";
import { POST_WORKFLOW_ACTION_HOTEL_URL } from "../../constant";

const PostWorkflowActionForHotel = (payload: any) => {
  return httpService.post(POST_WORKFLOW_ACTION_HOTEL_URL,payload);
};

export { PostWorkflowActionForHotel };