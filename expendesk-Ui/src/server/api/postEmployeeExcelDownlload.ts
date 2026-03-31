import { httpService } from "../../services/httpService";
import { DOWNLOAD_EMPLOYEE_TEMPLATE } from "../../constant";

const DownloadEmployeeTemplate = async () => {
  const response = await httpService.get(
    DOWNLOAD_EMPLOYEE_TEMPLATE,
    { responseType: "blob" }
  );

  return response.data;
};

export { DownloadEmployeeTemplate };