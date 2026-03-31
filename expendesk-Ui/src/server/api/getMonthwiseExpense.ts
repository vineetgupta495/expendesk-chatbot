import { httpService } from "../../services/httpService";
import { getMonthwiseExpenseList } from "../../constant";

const GetMonthwiseExpense = (employee_id: number, selectedYear: number | string) => {
  return httpService.get(getMonthwiseExpenseList(employee_id, selectedYear));
};

export { GetMonthwiseExpense };
