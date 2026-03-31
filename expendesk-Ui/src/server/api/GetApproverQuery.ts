import { POST_QUERY_BY_APPROVER_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const GetApproverQueryVoucherList = (payload: any) => {
    return httpService.post(POST_QUERY_BY_APPROVER_URL, payload);
  };

export { GetApproverQueryVoucherList };