import { httpService } from "../../services/httpService";
import { POST_WITHDRAW_TRIP_URL } from "../../constant";

const PostWithdrawTrip = (payload: any) => {
  return httpService.post(POST_WITHDRAW_TRIP_URL,payload);
};

export { PostWithdrawTrip };