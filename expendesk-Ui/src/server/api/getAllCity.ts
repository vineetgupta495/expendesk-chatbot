import { httpService } from "../../services/httpService";
import { GET_CITY_URL } from "../../constant";

const GetCityCode = () => {
  return httpService.get(GET_CITY_URL);
};

export { GetCityCode };