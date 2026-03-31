import { WorkflowRow } from "../../intefaces/EmployeeCreationInterface";


export const validateWorkflowData = (workflowData: WorkflowRow[]): { valid: boolean; error?: string } => {
    if (!workflowData?.length) {
        return { valid: false, error: "No workflow data to save" };
    }

    const hasInvalidRows = workflowData.some((row) => !row.employee || !row.from );
    if (hasInvalidRows) {
        return { 
            valid: false, 
            error: "Please fill all workflow fields (Employee, From Date)" 
        };
    }

    const hasInvalidDates = workflowData.some((row) => new Date(row.from) > new Date(row.to));
    if (hasInvalidDates) {
        return { valid: false, error: "From date cannot be after To date" };
    }

    return { valid: true };
};
