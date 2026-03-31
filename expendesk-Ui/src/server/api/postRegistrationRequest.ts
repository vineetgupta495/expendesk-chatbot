import { httpService } from "../../services/httpService";
import { POST_REGISTRATION_REQUEST_URL } from "../../constant";

const PostRegistrationRequest = (payload: any) => {
  return httpService.post(POST_REGISTRATION_REQUEST_URL,payload);
};

export { PostRegistrationRequest };