
import { POST_DELEGATION_SAVE_URL } from "../../constant";
import { httpService } from "../../services/httpService";


const PostDaligationSave = (payload: any) => {
    return httpService.post(POST_DELEGATION_SAVE_URL, payload);
  };

export { PostDaligationSave };