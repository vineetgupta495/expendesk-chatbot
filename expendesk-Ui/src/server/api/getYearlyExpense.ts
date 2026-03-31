import { httpService } from "../../services/httpService";
import { getYearlyExpenseList } from "../../constant";

const GetYearlyExpense = (employee_id: number, selectedYear: number | string) => {
  return httpService.get(getYearlyExpenseList(employee_id, selectedYear));
};

export { GetYearlyExpense };