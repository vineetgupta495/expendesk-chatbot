import { httpService } from "../../services/httpService";
import { getVoucherDraftByTrip } from "../../constant";

const GetDraftTripVoucher = (trip_id: number) => {
    return httpService.get(getVoucherDraftByTrip(trip_id));
  };

export { GetDraftTripVoucher };