import { httpService } from "../../services/httpService";
import { POST_ADMIN_CREATE_EMPLOYEE_REQUEST_URL } from "../../constant";

const PostAdminCreateEmployeeRequest = (payload: any) => {
  return httpService.post(POST_ADMIN_CREATE_EMPLOYEE_REQUEST_URL,payload);
};

export { PostAdminCreateEmployeeRequest };