import { httpService } from "../../services/httpService";
import { GET_ALL_EMPLOYEE_DETAILS } from "../../constant";

const GetAllEmployeeDetails = () => {
  return httpService.get(GET_ALL_EMPLOYEE_DETAILS);
};

export { GetAllEmployeeDetails };