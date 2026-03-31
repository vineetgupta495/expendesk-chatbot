import { httpService } from "../../services/httpService";
import { GET_ALL_EMPLOYEES_URL } from "../../constant";

const GetAllEMployees = () => {
  return httpService.get(GET_ALL_EMPLOYEES_URL);
};

export { GetAllEMployees };