import { httpService } from "../../services/httpService";
import { getDuplicateVouchersByID } from "../../constant";

const GetDuplicateVoucherById = (voucher_id: number) => {
    return httpService.get(getDuplicateVouchersByID(voucher_id));
  };

export { GetDuplicateVoucherById };