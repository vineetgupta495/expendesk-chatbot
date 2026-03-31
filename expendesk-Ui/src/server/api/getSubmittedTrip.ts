
import { httpService } from "../../services/httpService";
import { getSubmittedTripData } from "../../constant";

const GetSubmittedTrip = (employee_id: number) => {
    return httpService.get(getSubmittedTripData(employee_id));
  };

export { GetSubmittedTrip };