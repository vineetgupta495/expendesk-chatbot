import { httpService } from "../../services/httpService";
import { POST_CREATE_EMPLOYEE_REQUEST_URL } from "../../constant";

const PostCreateEmployeeRequest = (payload: any) => {
  return httpService.post(POST_CREATE_EMPLOYEE_REQUEST_URL,payload);
};

export { PostCreateEmployeeRequest };