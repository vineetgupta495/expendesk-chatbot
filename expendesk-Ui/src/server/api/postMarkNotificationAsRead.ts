import { httpService } from "../../services/httpService";
import { POST_MARK_AS_READ_NOTIFICATION } from "../../constant";

const PostMarkNotificationAsRead = (payload: any) => {
  return httpService.post(POST_MARK_AS_READ_NOTIFICATION, payload);   
}

export { PostMarkNotificationAsRead };