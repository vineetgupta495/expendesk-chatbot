import { httpService } from "../../services/httpService";
import { UPDATE_EMPLOYEE } from "../../constant";
import { ActualApiResponse } from "../../intefaces/EmployeeCreationInterface";



const PostUpdateEmployee = async (payload: any): Promise<ActualApiResponse<any>> => {
  const res = await httpService.post(UPDATE_EMPLOYEE, payload);
  
  return {
    success: !res.error,               // map API error to success
    msg: res.message || "",            // map API message to msg
    data: res.data,
  };
};

export { PostUpdateEmployee };
