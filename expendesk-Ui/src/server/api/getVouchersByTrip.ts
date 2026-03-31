import { httpService } from "../../services/httpService";
import { getVoucherByTrip } from "../../constant";

const GetVoucherByTrip = (trip_id: number) => {
    return httpService.get(getVoucherByTrip(trip_id));
  };

export { GetVoucherByTrip };