import { httpService } from "../../services/httpService";
import { POST_FILTERED_OVERALL_REPORT_URL } from "../../constant";

const PostDeparmentWiseReport = (payload: any) => {
  return httpService.post(POST_FILTERED_OVERALL_REPORT_URL,payload);
};

export { PostDeparmentWiseReport };