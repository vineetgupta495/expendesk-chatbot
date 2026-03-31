import { httpService } from "../../services/httpService";
import { POST_VOUCHER_SUMMARY_URL } from "../../constant";

const PostVoucherSummary = (payload: any) => {
  return httpService.post(POST_VOUCHER_SUMMARY_URL,payload);
};

export { PostVoucherSummary };