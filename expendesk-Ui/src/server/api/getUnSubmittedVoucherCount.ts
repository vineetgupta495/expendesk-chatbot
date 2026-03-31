import { httpService } from "../../services/httpService";
import { getUnsubmittedVoucherList } from "../../constant";

const GetUnSubmittedExpenseList = (employee_id: number) => {
  return httpService.get(getUnsubmittedVoucherList(employee_id));
};

export { GetUnSubmittedExpenseList };