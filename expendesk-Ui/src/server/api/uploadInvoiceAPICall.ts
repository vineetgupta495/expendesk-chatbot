import { httpService } from "../../services/httpService";
import { UPLOAD_IMAGE_FOR_SCANNING_URL } from "../../constant";

const UploadInvoice = (payLoad: {
  files: File[];
  tripId?: number;
  employeeId?: number;
}) => {
  const { files, tripId, employeeId } = payLoad;
  return httpService.uploadFiles(UPLOAD_IMAGE_FOR_SCANNING_URL, files, tripId, employeeId);
};

export { UploadInvoice };
