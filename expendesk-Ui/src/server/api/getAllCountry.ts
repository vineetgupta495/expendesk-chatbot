import { httpService } from "../../services/httpService";
import { GET_COUNTRY_URL } from "../../constant";

const GetCountryCode = () => {
  return httpService.get(GET_COUNTRY_URL);
};

export { GetCountryCode };