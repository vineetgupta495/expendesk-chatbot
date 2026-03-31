import { httpService } from "../../services/httpService";
import { GET_RULE_URL } from "../../constant";

const GetRule = () => {
  return httpService.get(GET_RULE_URL);
};

export { GetRule };