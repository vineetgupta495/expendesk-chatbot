import { httpService } from "../../services/httpService";
import {  GET_ALL_WORKFLOW_NAME } from "../../constant";


const GetAllWorkflowPackages = () => {
  return httpService.get(GET_ALL_WORKFLOW_NAME);
};

export { GetAllWorkflowPackages };