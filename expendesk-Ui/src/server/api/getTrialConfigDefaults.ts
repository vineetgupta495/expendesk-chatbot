import { httpService } from "../../services/httpService";
import { GET_EXTENSION_TRIAL_CONFIG_DEFAULTS_URL, GET_TRIAL_CONFIG_DEFAULTS_URL } from "../../constant";

const GetTrialConfigDefaults = () => {
  return httpService.get(GET_TRIAL_CONFIG_DEFAULTS_URL);
};

const GetExtensionTrialConfigDefaults = () => {
  return httpService.get(GET_EXTENSION_TRIAL_CONFIG_DEFAULTS_URL);
};

export { GetTrialConfigDefaults,GetExtensionTrialConfigDefaults };