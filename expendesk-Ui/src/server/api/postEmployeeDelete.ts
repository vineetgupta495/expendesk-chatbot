import { httpService } from "../../services/httpService";
import { DELETE_EMPLOYEE } from "../../constant";

const PostEmployeeDelete = (payload: any) => {
  return httpService.post(DELETE_EMPLOYEE,payload);
};

export { PostEmployeeDelete };