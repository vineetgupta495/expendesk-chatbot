import { httpService } from "../../services/httpService";
import { getVouchersByID } from "../../constant";

const GetVoucherById = (voucher_id: number) => {
    return httpService.get(getVouchersByID(voucher_id));
  };

export { GetVoucherById };