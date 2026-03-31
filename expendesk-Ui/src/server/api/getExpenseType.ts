
import { httpService } from "../../services/httpService";
import { GET_EXPENSE_TYPE_URL } from "../../constant";

const GetExpenseType = () => {
  return httpService.get(GET_EXPENSE_TYPE_URL);
};

export { GetExpenseType };