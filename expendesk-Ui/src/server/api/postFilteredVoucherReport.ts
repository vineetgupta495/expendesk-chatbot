import { httpService } from "../../services/httpService";
import { POST_FILTERED_VOUCHER_REPORT_URL } from "../../constant";

const PostFilteredVoucherReport = (payload: any) => {
  return httpService.post(POST_FILTERED_VOUCHER_REPORT_URL,payload);
};

export { PostFilteredVoucherReport };