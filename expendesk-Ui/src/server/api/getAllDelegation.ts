import { httpService } from "../../services/httpService";
import { getAllDelegationData} from "../../constant";

const GetDelegationDetails = (delegatedById: number) => {
    return httpService.get(getAllDelegationData(delegatedById));
  };

export { GetDelegationDetails };