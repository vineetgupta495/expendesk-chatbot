import { httpService } from "../../services/httpService";
import { POST_VOUCHER_LIST_BY_URL } from "../../constant";

const PostAllVouchersList = (payload: any) => {
  return httpService.post(POST_VOUCHER_LIST_BY_URL,payload);
};

export { PostAllVouchersList };