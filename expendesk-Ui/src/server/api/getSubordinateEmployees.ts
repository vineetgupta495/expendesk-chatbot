
import { httpService } from "../../services/httpService";
import { getSubordinate } from "../../constant";

const GetSubordinateEmployees = (employee_id: number) => {
    return httpService.get(getSubordinate(employee_id));
  };

export { GetSubordinateEmployees };