import { httpService } from "../../services/httpService";
import { POST_EMPLOYEE_DESIGNATION } from "../../constant";

const PostDesignationForEmployee = (payload: any) => {
  return httpService.post(POST_EMPLOYEE_DESIGNATION,payload);
};

export { PostDesignationForEmployee };