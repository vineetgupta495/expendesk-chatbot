import { httpService } from "../../services/httpService";
import { POST_TRIP_SUMMARY_URL } from "../../constant";

const PostTripSummary = (payload: any) => {
  return httpService.post(POST_TRIP_SUMMARY_URL,payload);
};

export { PostTripSummary };