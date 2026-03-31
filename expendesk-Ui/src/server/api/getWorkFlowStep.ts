import { httpService } from "../../services/httpService";
import { FETCH_WORKFLOW_STEP_BY_ID } from "../../constant";

const getAllAvailableWorkflowSteps = (workflowId: number) => {
  return httpService.post(FETCH_WORKFLOW_STEP_BY_ID, {
    workflow_id: workflowId,
  });
};

export { getAllAvailableWorkflowSteps };