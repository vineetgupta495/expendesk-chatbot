import { httpService } from "../../services/httpService";
import { GET_ALL_CITIES_URL} from "../../constant";

const GetAllCityForTenant = () => {
  return httpService.get(GET_ALL_CITIES_URL);
};

export { GetAllCityForTenant };