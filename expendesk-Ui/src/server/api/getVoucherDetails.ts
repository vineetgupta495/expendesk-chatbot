
import { httpService } from "../../services/httpService";
import { getVoucherDetailsData } from "../../constant";

const GetSubmittedVoucherDetails = (voucher_id: number) => {
    return httpService.get(getVoucherDetailsData(voucher_id));
  };

export { GetSubmittedVoucherDetails };