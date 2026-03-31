import { httpService } from "../../services/httpService";
import { POST_ELIGIBILITY_BULK_UPLOAD } from "../../constant";

const PostEligibilityBulkUpload = async (file: File) => {
  const response = await httpService.uploadFiles(
    POST_ELIGIBILITY_BULK_UPLOAD,
    [file]
  );

  console.log("Raw upload response:", response);

  return response; 
};
export { PostEligibilityBulkUpload };
