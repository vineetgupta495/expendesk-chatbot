import { httpService } from "../../services/httpService";
import { GET_ALL_WORKFLOW } from "../../constant";

const GetAllWorkflow = () => {
  return httpService.get(GET_ALL_WORKFLOW);
};

export { GetAllWorkflow };