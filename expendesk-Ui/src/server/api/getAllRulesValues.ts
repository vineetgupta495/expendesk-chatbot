import { httpService } from "../../services/httpService";
import { GET_RULE_VALUES } from "../../constant";

const GetRuleValues = () => {
  return httpService.get(GET_RULE_VALUES);
};

export { GetRuleValues };