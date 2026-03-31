
import { httpService } from "../../services/httpService";
import { getWorkflowSteps } from "../../constant";
import { WorkflowAPIResponse } from "../../intefaces/EmployeeCreationInterface";


export const GetWorkflowSteps = async (gradeId: string): Promise<WorkflowAPIResponse> => {
  try {
    const response = await httpService.get(getWorkflowSteps(gradeId));
    return response.data; // Axios wraps actual response in `data`
  } catch (error) {
    console.error("Error fetching workflow steps:", error);
    return { success: false, msg: "", data: { workflow_name: "", grade_id: 0, steps: [], workflow_id: 0, route_through_finance_head: "" } };
  }
};
