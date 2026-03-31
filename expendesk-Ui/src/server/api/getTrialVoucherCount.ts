import { httpService } from "../../services/httpService";
import { GET_VOUCHER_COUNT_URL } from "../../constant";

const GetVoucherCount = () => {
  return httpService.get(GET_VOUCHER_COUNT_URL);
};

export { GetVoucherCount };