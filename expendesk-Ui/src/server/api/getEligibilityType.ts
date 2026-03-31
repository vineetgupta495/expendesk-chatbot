
import { httpService } from "../../services/httpService";
import { getEligibilityType } from "../../constant";

const GetEligibilityType = (status: string) => {
    return httpService.get(getEligibilityType(status));
  };

export { GetEligibilityType };