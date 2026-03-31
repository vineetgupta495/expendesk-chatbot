import { httpService } from "../../services/httpService";
import { getVoucherDrafNonTriptList } from "../../constant";

const GetDraftNonTripVoucherList = (employee_id: number) => {
    return httpService.get(getVoucherDrafNonTriptList(employee_id));
  };

export { GetDraftNonTripVoucherList };