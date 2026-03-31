import { httpService } from "../../services/httpService";
import { POST_CREATE_TRIP_URL } from "../../constant";

const PostCreateTrip = (payload: any) => {
  return httpService.post(POST_CREATE_TRIP_URL,payload);
};

export { PostCreateTrip };