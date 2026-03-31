import { httpService } from "../../services/httpService";
import { POST_UPDATE_TRIP_URL } from "../../constant";

const PostUpdateTrip = (payload: any) => {
  return httpService.post(POST_UPDATE_TRIP_URL,payload);
};

export { PostUpdateTrip };