import { httpService } from "../../services/httpService";
import { getVoucherNonTripByStatus } from "../../constant";
import { DraftVoucherParams } from "../../intefaces/NonTripVoucherStatus";


const GetNonTripVoucherByStatus = ({ employeeId, expenseStatus }: DraftVoucherParams) => {
  return httpService.get(getVoucherNonTripByStatus(employeeId, expenseStatus));
};

export { GetNonTripVoucherByStatus };