import { httpService } from "../../services/httpService";
import { getMenuesByRole } from "../../constant";

const GetMenuByRole = (role_id: number) => {
  return httpService.get(getMenuesByRole(role_id));
};

export { GetMenuByRole };