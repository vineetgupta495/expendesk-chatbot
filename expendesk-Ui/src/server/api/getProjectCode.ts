import { httpService } from "../../services/httpService";
import { GET_PROJECT_CODE_URL } from "../../constant";

const GetProjectCode = () => {
  return httpService.get(GET_PROJECT_CODE_URL);
};

export { GetProjectCode };
