import { POST_RESUBMIT_VOUCHER_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const PostResubmit = (payload: any) => {
    return httpService.post(POST_RESUBMIT_VOUCHER_URL, payload);
  };

export { PostResubmit };