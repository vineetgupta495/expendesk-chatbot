import { httpService } from "../../services/httpService";
import { SAVE_VOUCHER_REMARKS } from "../../constant";


const SaveVoucherRemarks = (payLoad: any) => {
  return httpService.post(SAVE_VOUCHER_REMARKS, payLoad);
};

export { SaveVoucherRemarks };