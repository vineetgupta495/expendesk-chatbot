
import {POST_DELEGATION_DELETE_URL } from "../../constant";
import { httpService } from "../../services/httpService";


const PostDaligationDelete = (payload: any) => {
    return httpService.post(POST_DELEGATION_DELETE_URL, payload);
  };

export { PostDaligationDelete };