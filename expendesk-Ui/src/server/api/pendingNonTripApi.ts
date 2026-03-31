import { GET_PENDING_NON_TRIP_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const GetPendingNonTripVoucherList = (payload: any) => {
    return httpService.post(GET_PENDING_NON_TRIP_URL, payload);
  };

export { GetPendingNonTripVoucherList };