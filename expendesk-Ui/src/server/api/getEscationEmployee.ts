import { httpService } from "../../services/httpService";
import { GET_ESCALATED_EMPLOYEES} from "../../constant";

const GetEscalatedEmployees = (payload: any) => {
  return httpService.post(GET_ESCALATED_EMPLOYEES,payload);
};

export { GetEscalatedEmployees };