import { httpService } from "../../services/httpService";
import { POST_APPROVE_REGISTRATION_REQUEST_URL } from "../../constant";

const PostApproveRegistrationRequest = (payload: any) => {
  return httpService.post(POST_APPROVE_REGISTRATION_REQUEST_URL,payload);
};

export { PostApproveRegistrationRequest };