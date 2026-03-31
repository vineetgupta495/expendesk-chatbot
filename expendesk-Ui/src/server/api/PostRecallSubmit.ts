import { POST_RESUBMIT_DELETE_VOUCHER_URL } from "../../constant";
import { httpService } from "../../services/httpService";

const PostRecallSubmit = (payload: any) => {
    return httpService.post(POST_RESUBMIT_DELETE_VOUCHER_URL, payload);
};

export { PostRecallSubmit };