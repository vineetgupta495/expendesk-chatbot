import { httpService } from "../../services/httpService";
import { DOWNLOAD_ELIGIBILITY_TEMPLATE } from "../../constant";

const DownloadEligibilityTemplate = async () => {
  const response = await httpService.get(
    DOWNLOAD_ELIGIBILITY_TEMPLATE,
    { responseType: "blob" }
  );

  return response.data;
};

export { DownloadEligibilityTemplate };