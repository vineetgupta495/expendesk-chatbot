
import { httpService } from "../../services/httpService";
import { GET_VOUCHER_REPORT_URL } from "../../constant";

const GetVoucherReport = () => {
    return httpService.get(GET_VOUCHER_REPORT_URL);
  };

export { GetVoucherReport };