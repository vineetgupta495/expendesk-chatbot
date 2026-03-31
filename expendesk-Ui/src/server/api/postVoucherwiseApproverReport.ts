import { httpService } from "../../services/httpService";
import { POST_SUBMITTED_VOUCHER_REPORT_URL } from "../../constant";

const postVoucherwiseApproverReport = (payload: any) => {
  return httpService.post(POST_SUBMITTED_VOUCHER_REPORT_URL,payload);
};

export { postVoucherwiseApproverReport };