import { httpService } from "../../services/httpService";
import { GET_STATE_URL } from "../../constant";

const GetStateCode = () => {
  return httpService.get(GET_STATE_URL);
};

export { GetStateCode };