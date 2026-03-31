import { useCallback } from "react";
import { Employee, INITIAL_EMPLOYEE_DATA, Option } from "../../../../intefaces/EmployeeCreationInterface";

export const useDialogHandlers = (
    employees: Employee[],
    setEditIndex: (index: number | null) => void,
    setCurrentEmployeeData: (data: Employee) => void,
    setDesignationOptions: (options: Option[]) => void,
    setShowWorkflowManager: (show: boolean) => void,
    setWorkflowData: (data: any[]) => void,
    setDesignationEmployeeMap: (map: Map<any, any>) => void,
    setDialogOpen: (open: boolean) => void,
    setDeleteDialogOpen: (open: boolean) => void,
    setDeleteIndex: (index: number | null) => void,
    updateDesignationOptions: (gradeId: string | number) => void,
    normalizeEmployeeDataForForm: (data: Employee) => Employee,
    handleAlert: (type: "success" | "error", message: string) => void,
    loadMasterData: () => Promise<void>
) => {
    const openAddDialog = useCallback(async () => {
        await loadMasterData();
        setEditIndex(null);
        setCurrentEmployeeData(INITIAL_EMPLOYEE_DATA);
        setDesignationOptions([]);
        setDialogOpen(true);
    }, [loadMasterData, setEditIndex, setCurrentEmployeeData, setDesignationOptions, setDialogOpen]);

    const openEditDialog = useCallback(async (index: number) => {
        if (index < 0 || index >= employees.length) {
            handleAlert("error", "Invalid employee selected");
            return;
        }

        const employee = employees[index];
        const normalized = normalizeEmployeeDataForForm(employee);

        await loadMasterData();

        setEditIndex(index);
        setCurrentEmployeeData(normalized);

        if (employee.grade_id) {
            updateDesignationOptions(employee.grade_id);
        } else {
            setDesignationOptions([]);
        }

        setDialogOpen(true);
    }, [employees, normalizeEmployeeDataForForm, updateDesignationOptions, setEditIndex, setCurrentEmployeeData, setDesignationOptions, setDialogOpen, handleAlert, loadMasterData]);

    const closeDialog = useCallback(() => {
        setDialogOpen(false);
        setEditIndex(null);
        setCurrentEmployeeData(INITIAL_EMPLOYEE_DATA);
        setDesignationOptions([]);
        setWorkflowData([]);
        setShowWorkflowManager(false);
        setDesignationEmployeeMap(new Map());
    }, [setDialogOpen, setEditIndex, setCurrentEmployeeData, setDesignationOptions, setWorkflowData, setShowWorkflowManager, setDesignationEmployeeMap]);

    const openDeleteDialog = useCallback((index: number) => {
        setDeleteIndex(index);
        setDeleteDialogOpen(true);
    }, [setDeleteIndex, setDeleteDialogOpen]);

    const closeDeleteDialog = useCallback(() => {
        setDeleteDialogOpen(false);
        setDeleteIndex(null);
    }, [setDeleteDialogOpen, setDeleteIndex]);

    return {
        openAddDialog,
        openEditDialog,
        closeDialog,
        openDeleteDialog,
        closeDeleteDialog,
    };
};