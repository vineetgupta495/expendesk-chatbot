import { httpService } from "../../services/httpService";
import { POST_EMPLOYEE_CREATE } from "../../constant";
import { ActualApiResponse } from "../../intefaces/EmployeeCreationInterface";



const PostCreateEmployee = async (payload: any): Promise<ActualApiResponse<any>> => {
  const res = await httpService.post(POST_EMPLOYEE_CREATE, payload);

  return {
    success: !res.error,          // Map API's error -> success
    msg: res.message || "",       // Map message -> msg
    data: res.data,
  };
};

export { PostCreateEmployee };
