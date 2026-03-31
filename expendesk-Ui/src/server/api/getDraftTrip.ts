
import { httpService } from "../../services/httpService";
import { getDraftTripData } from "../../constant";

const GetDraftTrip = (employee_id: number) => {
    return httpService.get(getDraftTripData(employee_id));
  };

export { GetDraftTrip };
