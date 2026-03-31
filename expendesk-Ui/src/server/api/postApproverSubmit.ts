import { httpService } from "../../services/httpService";
import { APPROVER_RESUBMIT_URL } from "../../constant";


const PostApproverResubmit = (payLoad: any) => {
  return httpService.post(APPROVER_RESUBMIT_URL, payLoad);
};

export { PostApproverResubmit };