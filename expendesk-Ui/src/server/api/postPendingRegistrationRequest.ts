import { httpService } from "../../services/httpService";
import { POST_PENDING_REGISTRATION_REQUEST_URL } from "../../constant";

/** Payload type for pending registration request */
export interface PendingRegistrationRequestPayload {
  role: string;
  registration_status: string | null;
  subscription_mode: string | null;
}

const PostPendingRegistrationRequest = (
  payload: PendingRegistrationRequestPayload
) => {
  return httpService.post(
    POST_PENDING_REGISTRATION_REQUEST_URL,
    payload
  );
};

export { PostPendingRegistrationRequest };