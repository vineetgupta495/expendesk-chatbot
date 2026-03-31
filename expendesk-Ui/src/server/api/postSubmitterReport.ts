import { httpService } from "../../services/httpService";
import { POST_SUBMITTED_REPORT_URL } from "../../constant";

const PostSubmitterReport = (payload: any) => {
  return httpService.post(POST_SUBMITTED_REPORT_URL,payload);
};

export { PostSubmitterReport };