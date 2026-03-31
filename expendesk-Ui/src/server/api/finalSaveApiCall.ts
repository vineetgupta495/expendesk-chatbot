import { httpService } from "../../services/httpService";
import { SAVE_VOUCHER_URL } from "../../constant";


const SaveVoucher = (payLoad: any) => {
  return httpService.post(SAVE_VOUCHER_URL, payLoad);
};

export { SaveVoucher };