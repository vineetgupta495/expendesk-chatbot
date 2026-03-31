import { POST_QUESRIES_BY_TASK_ID_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const PostQueriesByTaskId = (payload: any) => {
    return httpService.post(POST_QUESRIES_BY_TASK_ID_URL, payload);
  };

export { PostQueriesByTaskId };