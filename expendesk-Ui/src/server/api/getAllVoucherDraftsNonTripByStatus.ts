import { httpService } from "../../services/httpService";
import { getVoucherDraftNonTripByStatus } from "../../constant";

interface DraftVoucherParams {
  employeeId: number;
  isReviewed: string;
}

const GetDraftNonTripVoucherByStatus = ({ employeeId, isReviewed }: DraftVoucherParams) => {
  return httpService.get(getVoucherDraftNonTripByStatus(employeeId, isReviewed));
};

export { GetDraftNonTripVoucherByStatus };