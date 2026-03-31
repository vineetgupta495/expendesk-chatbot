import { httpService } from "../../services/httpService";
import { getVoucherNonTrip } from "../../constant";

const GetNonTripVoucher = (employee_id: number) => {
    return httpService.get(getVoucherNonTrip(employee_id));
  };

export { GetNonTripVoucher };