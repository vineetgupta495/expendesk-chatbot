import { GET_TIERS_URL } from "../../constant";
import { httpService } from "../../services/httpService";

const GetAllTiers = () => {
  return httpService.get(GET_TIERS_URL);
};

export { GetAllTiers };