import { httpService } from "../../services/httpService";
import { GET_GRADE_DESIGNATION_OPTIONS } from "../../constant";

const GetGradeDesignation= () => {
  return httpService.get(GET_GRADE_DESIGNATION_OPTIONS);
};

export { GetGradeDesignation };