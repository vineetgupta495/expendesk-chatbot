import { GET_PENDING_TRIP_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const GetPendingTripVoucherList = (payload: any) => {
    return httpService.post(GET_PENDING_TRIP_URL, payload);
  };

export { GetPendingTripVoucherList };