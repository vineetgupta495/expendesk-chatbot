import { httpService } from "../../services/httpService";
import { GET_ALL_ROLES } from "../../constant";

const GetAllWorkflowroles = () => {
  return httpService.get(GET_ALL_ROLES);
};

export { GetAllWorkflowroles };