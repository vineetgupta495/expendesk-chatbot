import { POST_QUERY_APPROVER_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const GetApproverQueriedVoucherList = (payload: any) => {
    return httpService.post(POST_QUERY_APPROVER_URL, payload);
  };

export { GetApproverQueriedVoucherList };