import { httpService } from "../../services/httpService";
import { getTripDetailsData } from "../../constant";

const GetTripDetails = (trip_id: number) => {
    return httpService.get(getTripDetailsData(trip_id));
  };

export { GetTripDetails };