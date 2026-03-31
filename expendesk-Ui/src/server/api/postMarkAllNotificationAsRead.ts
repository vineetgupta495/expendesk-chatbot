import { httpService } from "../../services/httpService";
import { POST_MARK_AS_ALL_READ_NOTIFICATION } from "../../constant";

const PostMarkAllNotificationAsRead = (payload: any) => {
  return httpService.post(POST_MARK_AS_ALL_READ_NOTIFICATION, payload);   
}

export { PostMarkAllNotificationAsRead };