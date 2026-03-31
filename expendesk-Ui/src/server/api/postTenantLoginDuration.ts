import { httpService } from "../../services/httpService";
import { POST_TENANT_LOGIN_DURATION_URL } from "../../constant";

const PostTenantLoginDuration = (payload: any) => {
  return httpService.post(POST_TENANT_LOGIN_DURATION_URL, payload);
};

export { PostTenantLoginDuration };