import { httpService } from "../../services/httpService";
import { POST_SEND_TRIAL_MAIL_URL } from "../../constant";

export const PostSendTrialMail = (clientId: number) => {
  return httpService.post(POST_SEND_TRIAL_MAIL_URL, {
    clientId,
  });
};