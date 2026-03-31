import { DisplayEmployeeData, Employee, Option, WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";

export const transformEmployeesToDisplayData = (employees: Employee[]): DisplayEmployeeData[] => {
    return employees.map((employee, index) => ({
        id: employee.employee_id || index,
        employee_id: employee.employee_id,
        employee_name: employee.employee_name,
        employee_code: employee.employee_code,
        email_id: employee.email_id,
        city_id: employee.city_id?.toString() || "",
        city_name: (employee as any).city_name || "",  
        grade_id: employee.grade_id?.toString() || "",
        grade_name: (employee as any).grade_name || "",  
        designation_id: employee.designation_id?.toString() || "",
        designation_name: (employee as any).designation_name || "", 
        department_id: employee.department_id?.toString() || "",
        department_name: (employee as any).department_name || "", 
        roles: employee.roles,
        role_ids: employee.role_ids,
        workflow_steps: employee.workflow_steps,
        created_on: employee.created_on,
        _index: index,
    }));
};

export const getAllDesignationOptions = (gradesMaster: any[]): Option[] => {
    if (!gradesMaster?.length) return [];

    const all: Option[] = [];
    gradesMaster.forEach(grade => {
        if (Array.isArray(grade.designations)) {
            grade.designations.forEach((d: any) => {
                all.push({
                    label: d.designation_name,
                    value: d.designation_id.toString(),
                });
            });
        }
    });
    return all;
};

export const normalizeEmployeeDataForForm = (employeeData: Employee): Employee => {
    let roleIds: (string | number)[] = [];

    if (employeeData.roles?.length) {
        roleIds = employeeData.roles.map((r) => r?.role_id?.toString() || "").filter(id => id !== "");
    } else if (Array.isArray(employeeData.role_ids)) {
        roleIds = employeeData.role_ids.map(id => id?.toString() || "").filter(id => id !== "");
    }

    return {
        ...employeeData,
        role_ids: roleIds,
        city_id: employeeData.city_id?.toString() || "",
        grade_id: employeeData.grade_id?.toString() || "",
        designation_id: employeeData.designation_id?.toString() || "",
        department_id: employeeData.department_id?.toString() || "",
    };
};
export const getWorkflowChangeStatus = (
    editIndex: number | null,
    newWorkflowData: WorkflowRow[],
    oldWorkflowData: WorkflowRow[]
): { label: string; isCreated: boolean; employee_workflow_role_id?: number }[] => {
    if (editIndex === null) return [];

    return newWorkflowData.map((row) => {
        const oldRow = oldWorkflowData.find(
            (o) => o.employee_workflow_role_id === row.employee_workflow_role_id
        );

        // No matching old row → brand new step assignment → always create
        if (!oldRow) {
            return {
                label: row.label,
                isCreated: true,
                employee_workflow_role_id: row.employee_workflow_role_id
            };
        }

        const employeeChanged = Number(row.employee) !== Number(oldRow.employee);
        const backupChanged = Number(row.backupEmployee || 0) !== Number(oldRow.backupEmployee || 0);
        const fromChanged = row.from !== oldRow.from;


        const isCreated = employeeChanged || fromChanged || backupChanged;

        return {
            label: row.label,
            isCreated,
            isBackupChanged: backupChanged, // ✅ track separately
            employee_workflow_role_id: row.employee_workflow_role_id
        };
    });
    
};

// export const getWorkflowChangeStatus = (
//     editIndex: number | null,
//     newWorkflowData: WorkflowRow[],
//     oldWorkflowData: WorkflowRow[]
// ): { label: string; isCreated: boolean; employee_workflow_role_id?: number }[] => {
//     if (editIndex === null) return [];

//     return newWorkflowData.map((row) => {
//         const oldRow = oldWorkflowData.find(
//             (o) => o.employee_workflow_role_id === row.employee_workflow_role_id
//         );
        
//         if (!oldRow) {
//             return { 
//                 label: row.label, 
//                 isCreated: true,
//                 employee_workflow_role_id: row.employee_workflow_role_id
//             };
//         }

//         const employeeChanged = Number(row.employee) !== Number(oldRow.employee);
//         const fromChanged = row.from !== oldRow.from;
//         const isCreated = employeeChanged && fromChanged;

//         return { 
//             label: row.label, 
//             isCreated,
//             employee_workflow_role_id: row.employee_workflow_role_id
//         };
//     });
// };