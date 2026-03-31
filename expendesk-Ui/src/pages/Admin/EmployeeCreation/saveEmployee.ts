import { GetAllEmployeeDetails } from "../../../server/api/getAllEmployeeDetails";
import { PostCreateEmployee } from "../../../server/api/postEmployeeCreate";
import { PostUpdateEmployee } from "../../../server/api/posUpdateEmployee";
import dayjs from "dayjs";
import EmployeeForm from "./Employee_section/EmployeeForm";
interface Role {
    role_id: number;
    role_name: string;
}

interface ApiResponse<T = any> {
    success: boolean;
    msg: string;
    data: T;
}

interface Employee {
    employee_id?: number;
    employee_name: string;
    employee_code: string;
    email_id: string;
    password: string;
    city_id: string | number;
    grade_id: string | number;
    designation_id: string | number;
    department_id: string | number;
    workflow_id? : string | number | null;
    role_ids: (string | number)[];
    roles?: Role[];
    [key: string]: any;
}

interface EmployeeFormData {
    employee_name: string;
    employee_code: string;
    email_id: string;
    password: string;
    city_id: string | number;
    grade_id: string | number;
    designation_id: string | number;
    department_id: string | number;
    workflow_id?: string | number | null;
    role_ids: (string | number)[];
}

interface WorkflowRow {
    label: string;
    role: string;
    employee: string | number;
    backupEmployee?: string | number; 
    from: string;
    to: string;
    workflow_name: string;
    workflow_role_id: number;
    employee_workflow_role_id?: number;
    backup_workflow_role_id?: number;
    isHistoryRow?: boolean; // ✅ add this
}

type SaveEmployeePayload = {
    employee_id?: number;
    employee_name: string;
    employee_code: string;
    email_id: string;
    password: string;
    city_id: number;
    grade_id: number;
    designation_id: number;
    department_id: number;
    workflow_id : number | string| null ;
    pin_code?: number;
    role_ids: number[];
    employee_workflow_steps: Array<{
        step_sequence: number;
        workflow_role_id: number;
        employee_id: number;
        effected_from: string;
        effected_to: string;
        backup_workflow_role_id?: number;
        backup_employee_id?: number;
    }>;
};

export const saveEmployee = async (
    currentEmployeeData: EmployeeFormData,
    editIndex: number | null,
    employees: Employee[],
    setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>,
    roleMaster: Role[],
    onClose: () => void,
    handleAlert?: (type: "success" | "error", message: string) => void,
    workflowData?: WorkflowRow[],
    changeStatus?: { label: string; isCreated: boolean; employee_workflow_role_id?: number }[],
     setLoading?: any
): Promise<boolean> => {
    setLoading?.(true);
    if (!currentEmployeeData.employee_name?.trim() || !currentEmployeeData.employee_code?.trim()) {
        console.error('Missing required employee data');
        handleAlert?.("error", "Please fill in all required fields.");
        return false;
    }
    console.log("workflowData in saveEmployee", workflowData);
console.log("payload for save api : ",currentEmployeeData)
console.log("payload for save api EmployeeForm : ", EmployeeForm)
    const convertRoleIdsToRoles = (roleIds: (string | number)[]): Role[] => {
        if (!Array.isArray(roleIds) || roleIds.length === 0 || !Array.isArray(roleMaster) || roleMaster.length === 0) {
            return [];
        }

        return roleIds
            .map((id) => {
                if (!id) return null;

                try {
                    const role = roleMaster.find((r) => {
                        return r && r.role_id && r.role_id.toString() === id.toString();
                    });
                    return role || null;
                } catch (error) {
                    console.error('Error converting role ID to role:', id, error);
                    return null;
                }
            })
            .filter((role): role is Role => role !== null);
    };

    let savedEmployee: Employee;
    const isEdit = editIndex !== null && editIndex >= 0 && editIndex < employees.length;

    if (isEdit) {
        const originalEmployee = employees[editIndex];

        savedEmployee = {
            ...currentEmployeeData,
            employee_id: originalEmployee.employee_id,
            roles: convertRoleIdsToRoles(currentEmployeeData.role_ids),
            ...Object.keys(originalEmployee).reduce((acc, key) => {
                if (!currentEmployeeData.hasOwnProperty(key) && originalEmployee.hasOwnProperty(key)) {
                    acc[key] = originalEmployee[key];
                }
                return acc;
            }, {} as any)
        };
        setEmployees((prev) => {
            const updated = [...prev];
            updated[editIndex] = savedEmployee;
            return updated;
        });

    } else {
        savedEmployee = {
            ...currentEmployeeData,
            roles: convertRoleIdsToRoles(currentEmployeeData.role_ids),
        };
        setEmployees((prev) => [...prev, savedEmployee]);

    }

    let mergedWorkflowData = workflowData || [];
    if (changeStatus && changeStatus.length > 0 && workflowData && workflowData.length > 0) {
        mergedWorkflowData = workflowData.map((row) => {
            const status = changeStatus.find(
                (s) => s.employee_workflow_role_id === (row as any).employee_workflow_role_id
            );
            return { ...row, isCreated: status ? status.isCreated : false };
        });
    }
    const employeeWorkflowSteps = mergedWorkflowData && mergedWorkflowData.length > 0
  ? mergedWorkflowData
      .filter((row) => !(row as any).isHistoryRow)                     // ✅ exclude history rows
      .filter((row) => row.employee && Number(row.employee) !== 0)     // ✅ exclude empty rows
      .filter((row) => {                                                // ✅ exclude unchanged rows
        const hasExistingId = (row as any).employee_workflow_role_id !== undefined;
        const isChanged = (row as any).isCreated === true;
        const isNew = !hasExistingId;
        return isNew || isChanged; // only send new rows OR changed rows
      })
      .map((row, index) => {
          const isCreate = (row as any).isCreated || false;
          const effectiveFrom = dayjs(row.from).format("YYYY-MM-DD");

          return {
            step_sequence: parseInt(row.label) || (index + 1),
            employee_workflow_role_id: (row as any).employee_workflow_role_id,
            workflow_role_id: row.workflow_role_id,
            employee_id: Number(row.employee),
            effected_from: effectiveFrom,
            effected_to: row.to ? dayjs(row.to).format("YYYY-MM-DD") : "",
            is_create: isCreate,
            // backup_workflow_role_id: Number((row as any).backup_workflow_role_id) || undefined,
            // backup_employee_id: Number((row as any).backupEmployee) || undefined,
            backup_workflow_role_id: (row as any).backup_workflow_role_id 
    ? Number((row as any).backup_workflow_role_id) 
    : undefined,  // ✅ undefined if empty, not 0
  backup_employee_id: (row as any).backupEmployee 
    ? Number((row as any).backupEmployee) 
    : undefined,  // ✅ undefined if empty, not 0
          };
      })
  : [];
  console.log("mergedWorkflowData for label 2:", 
  mergedWorkflowData
    ?.filter((row: any) => row.label === "2")
    ?.map((row: any) => ({
      label: row.label,
      employee: row.employee,
      backupEmployee: row.backupEmployee,
      isHistoryRow: row.isHistoryRow,
      isCreated: row.isCreated,
      employee_workflow_role_id: row.employee_workflow_role_id
    }))
);
//     const employeeWorkflowSteps = mergedWorkflowData && mergedWorkflowData.length > 0
//   ? mergedWorkflowData
//       .filter((row) => !(row as any).isHistoryRow)                    // ✅ exclude history rows
//       .filter((row) => row.employee && Number(row.employee) !== 0)    // ✅ exclude empty rows
//       .map((row, index) => {
//           const isCreate = (row as any).isCreated || false;

//           const effectiveFrom = isCreate
//             ? dayjs(row.from).format("YYYY-MM-DD")   // user-picked date (already set to today on change)
//             : dayjs(row.from).format("YYYY-MM-DD");  // unchanged → update existing

//           return {
//             step_sequence: parseInt(row.label) || (index + 1),
//             employee_workflow_role_id: (row as any).employee_workflow_role_id,
//             workflow_role_id: row.workflow_role_id,
//             employee_id: Number(row.employee),
//             effected_from: effectiveFrom,
//             effected_to: row.to ? dayjs(row.to).format("YYYY-MM-DD") : "",
//             is_create: isCreate,
//             backup_workflow_role_id: Number((row as any).backup_workflow_role_id) || undefined,
//             backup_employee_id: Number((row as any).backupEmployee) || undefined,
//           };
//       })
//   : [];
// const employeeWorkflowSteps = mergedWorkflowData && mergedWorkflowData.length > 0
//   ? mergedWorkflowData.map((row, index) => {
//       const isCreate = (row as any).isCreated || false;

//       // ── When creating a new record, use today as effected_from ──────
//       // This avoids duplicate entry on (employee_id, step_sequence, effected_from)
//       const effectiveFrom = isCreate
//         ? dayjs().format("YYYY-MM-DD")   // today → new record, old one becomes history
//         : dayjs(row.from).format("YYYY-MM-DD"); // unchanged → just update existing

//       return {
//         step_sequence: parseInt(row.label) || (index + 1),
//         employee_workflow_role_id: (row as any).employee_workflow_role_id,
//         workflow_role_id: row.workflow_role_id,
//         employee_id: Number(row.employee),
//         effected_from: effectiveFrom,
//         effected_to: row.to ? dayjs(row.to).format("YYYY-MM-DD") : "",
//         is_create: isCreate,
//         backup_workflow_role_id: Number((row as any).backup_workflow_role_id) || undefined,
//         backup_employee_id: Number((row as any).backupEmployee) || undefined,
//       };
//     })
//   : [];
    // const employeeWorkflowSteps = mergedWorkflowData && mergedWorkflowData.length > 0
    //     ? mergedWorkflowData.map((row, index) => ({
    //         step_sequence: parseInt(row.label) || (index + 1),
    //         employee_workflow_role_id: (row as any).employee_workflow_role_id,
    //         workflow_role_id: row.workflow_role_id,
    //         employee_id: Number(row.employee),
    //         effected_from: dayjs(row.from).format("YYYY-MM-DD"),
    //         effected_to: row.to ? dayjs(row.to).format("YYYY-MM-DD") : "",
    //         is_create: (row as any).isCreated || false,
    //         backup_workflow_role_id: (row as any).backup_workflow_role_id,
    //         backup_employee_id: (row as any).backupEmployee
    //     }))
    //     : [];

    const payload: SaveEmployeePayload = {
        employee_name: savedEmployee.employee_name,
        employee_code: savedEmployee.employee_code,
        email_id: savedEmployee.email_id,
        password: savedEmployee.password,
        city_id: Number(savedEmployee.city_id),
        grade_id: Number(savedEmployee.grade_id),
        designation_id: Number(savedEmployee.designation_id) || 0,
        department_id: Number(savedEmployee.department_id),
        workflow_id : Number(savedEmployee.workflow_id) || null,
        pin_code: 700001,
        role_ids: savedEmployee.role_ids.map((id) => Number(id)),
        employee_workflow_steps: employeeWorkflowSteps
    };

    if (isEdit && savedEmployee.employee_id) {
        payload.employee_id = Number(savedEmployee.employee_id);
    }

    console.log("Payload ready for API:", payload);
    console.log(`${isEdit ? 'Updating' : 'Creating'} employee${isEdit ? ' with ID: ' + payload.employee_id : ' (no employee_id field)'}`);
console.log("workflow steps payload:", employeeWorkflowSteps);
    try {
        let response: ApiResponse;

        if (isEdit) {
            response = await PostUpdateEmployee([payload]);

        } else {
            response = await PostCreateEmployee([payload]);
        }

        if (!response.success) {
            if (isEdit) {
                setEmployees((prev) => {
                    const updated = [...prev];
                    updated[editIndex] = employees[editIndex];
                    return updated;
                });
            } else {
                setEmployees((prev) => prev.slice(0, -1));
            }
            handleAlert?.("error", response.data.msg || `Failed to ${isEdit ? 'update' : 'create'} employee.`);
            return false;
        }

        const employeeResponse = await GetAllEmployeeDetails();
        const freshEmployees = employeeResponse.data || [];
        setEmployees(freshEmployees);

        handleAlert?.(
            "success",
            response.data.msg || `Employee ${isEdit ? 'updated' : 'created'} successfully!`
        );

        onClose();
        return true;
    } catch (error) {
        console.error("Error saving employee:", error);
        return false;
    }
    finally {
    setLoading?.(false); 
  }
};

