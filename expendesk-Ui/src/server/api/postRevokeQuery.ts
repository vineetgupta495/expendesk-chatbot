import { POST_WORKFLOW_ACTION_REVOKE_QUERY_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const PostRevokeQuery = (payload: any) => {
    return httpService.post(POST_WORKFLOW_ACTION_REVOKE_QUERY_URL, payload);
  };

export { PostRevokeQuery };