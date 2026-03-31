import { httpService } from "../../services/httpService";
import { SAVE_EXTRECTED_DATA_AS_DRAFT_URL } from "../../constant";


const SaveAsDraft = (payLoad: any) => {
  return httpService.post(SAVE_EXTRECTED_DATA_AS_DRAFT_URL, payLoad);
};

export { SaveAsDraft };