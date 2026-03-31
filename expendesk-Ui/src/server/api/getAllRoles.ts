import { httpService } from "../../services/httpService";
import { GET_ROLE_URL } from "../../constant";

const GetRoles = () => {
  return httpService.get(GET_ROLE_URL);
};

export { GetRoles };