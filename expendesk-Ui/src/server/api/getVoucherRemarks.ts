import { httpService } from "../../services/httpService";
import { GET_VOUCHER_REMARKS } from "../../constant";


const GetVoucherRemarks = (payLoad: any) => {
  return httpService.get(GET_VOUCHER_REMARKS(payLoad));
};

export { GetVoucherRemarks };