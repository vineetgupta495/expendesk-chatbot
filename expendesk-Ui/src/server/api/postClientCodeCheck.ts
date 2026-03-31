import { httpService } from "../../services/httpService";
import { POST_CHECK_CLIENTCODE_URL } from "../../constant";

const PostCheckClientCode = (clientCode: string) => {
  return httpService.post(
    `${POST_CHECK_CLIENTCODE_URL}?clientCode=${clientCode}`,
    {}
  );
};

export { PostCheckClientCode };