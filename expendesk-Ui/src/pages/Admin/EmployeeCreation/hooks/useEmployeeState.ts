import { useState } from "react";
import { AlertState, Employee, INITIAL_EMPLOYEE_DATA, WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";


export const useEmployeeState = () => {
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [currentEmployeeData, setCurrentEmployeeData] = useState<Employee>(INITIAL_EMPLOYEE_DATA);
    const [showWorkflowManager, setShowWorkflowManager] = useState(false);
    const [workflowData, setWorkflowData] = useState<WorkflowRow[]>([]);
    const [workflowRoleIds, setWorkflowRoleIds] = useState<number[]>([]);
    const [designationEmployeeMap, setDesignationEmployeeMap] = useState<Map<number, { label: string; value: string }[]>>(new Map());
    const [alert, setAlert] = useState<AlertState>({open: false,type: 'success',message: ''});

    return {
        loading,
        setLoading,
        dialogOpen,
        setDialogOpen,
        deleteDialogOpen,
        setDeleteDialogOpen,
        editIndex,
        setEditIndex,
        deleteIndex,
        setDeleteIndex,
        employees,
        setEmployees,
        currentEmployeeData,
        setCurrentEmployeeData,
        showWorkflowManager,
        setShowWorkflowManager,
        workflowData,
        setWorkflowData,
        workflowRoleIds,
        setWorkflowRoleIds,
        designationEmployeeMap,
        setDesignationEmployeeMap,
        alert,
        setAlert,
    };
};
