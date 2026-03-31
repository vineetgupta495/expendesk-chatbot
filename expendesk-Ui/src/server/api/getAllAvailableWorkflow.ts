import { httpService } from "../../services/httpService";
import { FETCH_ALL_WORKFLOW} from "../../constant";

const getAllAvailableWorkflow = () => {
  return httpService.get(FETCH_ALL_WORKFLOW);
};

export { getAllAvailableWorkflow };