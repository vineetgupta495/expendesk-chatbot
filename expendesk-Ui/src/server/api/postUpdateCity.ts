import { POST_UPDATE_CITY_URL } from "../../constant";
import { ActualApiResponse } from "../../intefaces/EmployeeCreationInterface";
import { httpService } from "../../services/httpService";

const PostUpdateCity = async (payload: any): Promise<ActualApiResponse<any>> => {
  const res = await httpService.post(POST_UPDATE_CITY_URL, payload);
  
  return {
    success: !res.error,               // map API error to success
    msg: res.message || "",            // map API message to msg
    data: res.data,
  };
};

export { PostUpdateCity };