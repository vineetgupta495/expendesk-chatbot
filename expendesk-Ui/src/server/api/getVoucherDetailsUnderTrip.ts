import { httpService } from "../../services/httpService";
import { getVoucherDetailsUnderTrip } from "../../constant";

const GetVoucherDetailsUnderTrip = (tripId: number) => {
    return httpService.get(getVoucherDetailsUnderTrip(tripId));
  };

export { GetVoucherDetailsUnderTrip };