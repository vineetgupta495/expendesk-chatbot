

import { httpService } from "../../services/httpService";
import { GET_ALL_DEPARTMENTS_URL } from "../../constant";

const GetAllDepartments = () => {
  return httpService.get(GET_ALL_DEPARTMENTS_URL);
};

export { GetAllDepartments };