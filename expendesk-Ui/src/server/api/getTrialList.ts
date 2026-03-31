import { httpService } from "../../services/httpService";
import { GET_TRIAL_NOT_STARTED_URL } from "../../constant";

const GetTrialNotStartedClients = () => {
  return httpService.get(GET_TRIAL_NOT_STARTED_URL);
};

export { GetTrialNotStartedClients };