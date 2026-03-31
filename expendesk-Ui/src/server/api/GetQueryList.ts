import { POST_QUERY_REPORT_URL} from "../../constant";
import { httpService } from "../../services/httpService";


const GetQueryVoucherList = (payload: any) => {
    return httpService.post(POST_QUERY_REPORT_URL, payload);
  };

export { GetQueryVoucherList };