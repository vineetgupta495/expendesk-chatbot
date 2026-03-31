import { useRef, useCallback, useMemo, useEffect, useState } from "react";
import { fetchMasterData, fetchEmployeeData } from "../fetchMasterData";
import { saveEmployee } from "../saveEmployee";
import { PostEmployeeDelete } from "../../../../server/api/postEmployeeDelete";
import { GetAllEmployeeDetails } from "../../../../server/api/getAllEmployeeDetails";
import {
  Employee,
  WorkflowRow,
} from "../../../../intefaces/EmployeeCreationInterface";
import { useEmployeeState } from "./useEmployeeState";
import { useMasterDataState } from "./useMasterDataState";
import { useAlertHandlers } from "./useAlertHandlers";
import { useDesignationHandlers } from "./useDesignationHandlers";
import { useDialogHandlers } from "./useDialogHandlers";
import { useWorkflowHandlers } from "./useWorkflowHandlers";
import { validateWorkflowData } from "../../../../components/utis/workflowValidation";
import {
  getAllDesignationOptions,
  getWorkflowChangeStatus,
  normalizeEmployeeDataForForm,
  transformEmployeesToDisplayData,
} from "./employeeDataTransformers";
import {
  PostBulkUpload,
  BulkUploadRowResult,
  BulkUploadSummary,
} from "../../../../server/api/postBulkUpload";
import * as XLSX from "xlsx";
import { DownloadEmployeeTemplate } from "../../../../server/api/postEmployeeExcelDownlload";

export const useEmployeeCreationHandler = () => {
  const hasFetchedEmployees   = useRef(false);
  const hasFetchedMasterData  = useRef(false);
  const [uploadError, setUploadError] = useState<string[] | null>(null);

  // ── NEW: SSE upload state ────────────────────────────────────────────────
  const [uploadRows,    setUploadRows]    = useState<BulkUploadRowResult[]>([]);
  const [uploadSummary, setUploadSummary] = useState<BulkUploadSummary | null>(null);
  const [isUploading,   setIsUploading]   = useState(false);

  const employeeState   = useEmployeeState();
  const masterDataState = useMasterDataState();
  const { handleAlert, closeAlert }   = useAlertHandlers(employeeState.setAlert);
  const { updateDesignationOptions }  = useDesignationHandlers(
    masterDataState.gradesMaster,
    masterDataState.setDesignationOptions,
  );

  const loadMasterData = useCallback(async () => {
    if (hasFetchedMasterData.current) return;
    hasFetchedMasterData.current = true;
    employeeState.setLoading(true);
    try {
      const {
        cityOptions, gradesData, gradeOptions,
        departmentOptions, rolesData, roleOptions,
      } = await fetchMasterData();
      masterDataState.setCityOptions(cityOptions || []);
      masterDataState.setGradesMaster(gradesData || []);
      masterDataState.setGradeOptions(gradeOptions || []);
      masterDataState.setDepartmentOptions(departmentOptions || []);
      masterDataState.setRoleMaster(rolesData || []);
      masterDataState.setRoleOption(roleOptions || []);
    } catch (error) {
      console.error("Error loading master data:", error);
      handleAlert("error", "Failed to load master data");
    } finally {
      employeeState.setLoading(false);
    }
  }, [handleAlert, employeeState, masterDataState]);

  const dialogHandlers = useDialogHandlers(
    employeeState.employees,
    employeeState.setEditIndex,
    employeeState.setCurrentEmployeeData,
    masterDataState.setDesignationOptions,
    employeeState.setShowWorkflowManager,
    employeeState.setWorkflowData,
    employeeState.setDesignationEmployeeMap,
    employeeState.setDialogOpen,
    employeeState.setDeleteDialogOpen,
    employeeState.setDeleteIndex,
    updateDesignationOptions,
    normalizeEmployeeDataForForm,
    handleAlert,
    loadMasterData,
  );

  useWorkflowHandlers(
    employeeState.currentEmployeeData,
    employeeState.workflowRoleIds,
    employeeState.setWorkflowData,
    employeeState.setWorkflowRoleIds,
    employeeState.setShowWorkflowManager,
    employeeState.setDesignationEmployeeMap,
    employeeState.setLoading,
    handleAlert,
  );

  useEffect(() => {
    if (
      employeeState.dialogOpen &&
      employeeState.currentEmployeeData.grade_id &&
      masterDataState.gradesMaster.length > 0
    ) {
      updateDesignationOptions(employeeState.currentEmployeeData.grade_id);
    }
  }, [
    masterDataState.gradesMaster,
    employeeState.dialogOpen,
    employeeState.currentEmployeeData.grade_id,
    updateDesignationOptions,
  ]);

  const displayEmployees = useMemo(
    () => transformEmployeesToDisplayData(employeeState.employees),
    [employeeState.employees],
  );
  const allDesignationOptions = useMemo(
    () => getAllDesignationOptions(masterDataState.gradesMaster),
    [masterDataState.gradesMaster],
  );

  const loadEmployeeData = useCallback(async () => {
    if (hasFetchedEmployees.current) return;
    hasFetchedEmployees.current = true;
    employeeState.setLoading(true);
    try {
      const { employeesData } = await fetchEmployeeData();
      employeeState.setEmployees(employeesData || []);
    } catch (error) {
      console.error("Error loading employee data:", error);
      handleAlert("error", "Failed to load employee data");
    } finally {
      employeeState.setLoading(false);
    }
  }, [handleAlert, employeeState]);

  const refreshEmployeeData = useCallback(async () => {
    hasFetchedEmployees.current = false;
    await loadEmployeeData();
  }, [loadEmployeeData]);

  const handleFormDataChange = useCallback(
    (data: Employee) => {
      const gradeChanged =
        data.grade_id !== employeeState.currentEmployeeData.grade_id;
      let updatedData = { ...data };
      if (gradeChanged) {
        updateDesignationOptions(data.grade_id);
        updatedData = { ...updatedData, designation_id: "" };
      }
      employeeState.setCurrentEmployeeData(updatedData);
    },
    [employeeState.currentEmployeeData.grade_id, updateDesignationOptions, employeeState],
  );

  const downloadEmployeeTemplate = useCallback(async () => {
    try {
      const blob = await DownloadEmployeeTemplate();
      const url  = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "employee_template.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
    }
  }, [handleAlert]);

  // =========================================================================
  // BULK UPLOAD — SSE version
  // =========================================================================

  const bulkUploadEmployee = useCallback(
    (file: File) => {
      if (!file) return;

      // ── Client-side Excel validation (unchanged from original) ────────────
      const runClientValidation = async (): Promise<boolean> => {
        const data     = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const sheet    =
          workbook.Sheets["EmployeeData"] ??
          workbook.Sheets[workbook.SheetNames[0]];
        const rows: any[] = XLSX.utils.sheet_to_json(sheet);

        if (rows.length === 0) {
          handleAlert("error", "Excel file is empty. Please add data and re-upload.");
          return false;
        }

        const requiredFields = [
          { key: "Employee Name *", label: "Employee Name"  },
          { key: "Employee Code *", label: "Employee Code"  },
          { key: "Email Id *",      label: "Email Id"       },
          { key: "Grade *",         label: "Grade"          },
          { key: "Designation *",   label: "Designation"    },
          { key: "Department *",    label: "Department"     },
          { key: "Role 1 *",        label: "Role 1"         },
        ];

        const requiredErrors: string[] = [];
        rows.forEach((r: any, index: number) => {
          const rowNumber     = index + 2;
          const missingFields = requiredFields
            .filter(({ key }) => !r[key] || r[key].toString().trim() === "")
            .map(({ label }) => label);
          if (missingFields.length > 0)
            requiredErrors.push(`• Row ${rowNumber}: Missing — ${missingFields.join(", ")}`);
        });
        if (requiredErrors.length > 0) {
          handleAlert("error", `Required fields missing:\n${requiredErrors.join("\n")}`);
          return false;
        }

        const emailRegex    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const invalidEmails: string[] = [];
        rows.forEach((r: any, index: number) => {
          const email = (r["Email Id *"] ?? r["Email Id"] ?? "").toString().trim();
          if (email && !emailRegex.test(email))
            invalidEmails.push(`• Row ${index + 2}: Invalid email "${email}"`);
        });
        if (invalidEmails.length > 0) {
          handleAlert("error", `Invalid email format:\n${invalidEmails.join("\n")}`);
          return false;
        }

        const emailEntries = rows.map((r: any, index: number) => ({
          rowNumber:    index + 2,
          email:        (r["Email Id *"] ?? r["Email Id"] ?? "").toString().toLowerCase().trim(),
          employeeCode: (r["Employee Code *"] ?? r["Employee Code"] ?? "").toString().trim(),
        }));

        const emailMap = new Map<string, number[]>();
        emailEntries.forEach(({ email, rowNumber }) => {
          if (!email) return;
          if (!emailMap.has(email)) emailMap.set(email, []);
          emailMap.get(email)!.push(rowNumber);
        });
        const duplicateEmails = [...emailMap.entries()].filter(([, rows]) => rows.length > 1);
        if (duplicateEmails.length > 0) {
          handleAlert("error", `Duplicate emails found:\n${duplicateEmails
            .map(([email, rowNums]) => `• "${email}" in rows: ${rowNums.join(", ")}`)
            .join("\n")}`);
          return false;
        }

        const codeMap = new Map<string, number[]>();
        emailEntries.forEach(({ employeeCode, rowNumber }) => {
          if (!employeeCode) return;
          if (!codeMap.has(employeeCode)) codeMap.set(employeeCode, []);
          codeMap.get(employeeCode)!.push(rowNumber);
        });
        const duplicateCodes = [...codeMap.entries()].filter(([, rows]) => rows.length > 1);
        if (duplicateCodes.length > 0) {
          handleAlert("error", `Duplicate Employee Codes found:\n${duplicateCodes
            .map(([code, rowNums]) => `• "${code}" in rows: ${rowNums.join(", ")}`)
            .join("\n")}`);
          return false;
        }

        return true;
      };

      // ── After validation passes, start SSE upload ─────────────────────────
      runClientValidation().then((valid) => {
        if (!valid) return;

        // Reset progress state for this new upload
        setUploadRows([]);
        setUploadSummary(null);
        setIsUploading(true);

        PostBulkUpload(file, {

          // ✅ Each row result pushed live as it arrives from the server
          onRowResult: (row: BulkUploadRowResult) => {
            setUploadRows((prev) => [...prev, row]);
          },

          // ✅ Final summary after all rows complete
          onSummary: (summary: BulkUploadSummary) => {
            setUploadSummary(summary);
          },

          // ✅ SSE "complete" event received — everything done
          onComplete: async () => {
            setIsUploading(false);
            await refreshEmployeeData();
            // Use functional update to read latest uploadRows snapshot
            setUploadRows((currentRows) => {
              const failed = currentRows.filter((r) => !r.success);
              if (failed.length === 0) {
                handleAlert("success", "All employees uploaded successfully");
              } else {
                handleAlert(
                  "error",
                  `Upload finished with ${failed.length} error(s):\n` +
                    failed
                      .map((r) => `Row ${r.rowNumber} (${r.employeeCode ?? "N/A"}): ${r.message}`)
                      .join("\n"),
                );
              }
              return currentRows; // no mutation — just reading
            });
          },

          // ✅ Whole-file failure (bad format, server crash, etc.)
          onError: (message: string) => {
            setIsUploading(false);
            handleAlert("error", `Upload failed: ${message}`);
          },
        });
      });
    },
    [handleAlert, refreshEmployeeData],
  );

  // =========================================================================
  // Save / Delete — unchanged from original
  // =========================================================================

  const saveEmployeeData = useCallback(
    async (isWorkflow: boolean = false) => {
      if (employeeState.loading) return false;
      employeeState.setLoading(true);
      try {
        let changeStatus: {
          label: string;
          isCreated: boolean;
          employee_workflow_role_id?: number;
        }[] = [];

        if (isWorkflow) {
          const validation = validateWorkflowData(employeeState.workflowData);
          if (!validation.valid) {
            handleAlert("error", validation.error!);
            return false;
          }
          if (employeeState.editIndex !== null) {
            const originalEmployee    = employeeState.employees[employeeState.editIndex];
            const originalWorkflowSteps = originalEmployee?.workflow_steps || [];
            const originalWorkflow: WorkflowRow[] = originalWorkflowSteps.map(
              (step, idx) => ({
                label: (step.step_sequence ?? idx + 1).toString(),
                role: "",
                employee: step.employee_id ?? "",
                backupEmployee: step.backup_employee_id ?? "",
                from: step.effected_from ?? "",
                to: step.effected_to ?? "",
                workflow_name: "",
                workflow_role_id: step.workflow_role_id,
                employee_workflow_role_id: step.employee_workflow_role_id,
                backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
                route_through_finance_head: "",
              }),
            );
            changeStatus = getWorkflowChangeStatus(
              employeeState.editIndex,
              employeeState.workflowData,
              originalWorkflow,
            );
            changeStatus.forEach(({ employee_workflow_role_id }) => {
              const targetRow = employeeState.workflowData.find(
                (w) => w.employee_workflow_role_id === employee_workflow_role_id,
              );
              if (targetRow) (targetRow as any).isCreated = true;
            });
          }
        }

        const success = await saveEmployee(
          employeeState.currentEmployeeData,
          employeeState.editIndex,
          employeeState.employees,
          employeeState.setEmployees,
          masterDataState.roleMaster,
          dialogHandlers.closeDialog,
          handleAlert,
          isWorkflow ? employeeState.workflowData : [],
          changeStatus,
          employeeState.setLoading,
        );

        if (success && isWorkflow) {
          employeeState.setShowWorkflowManager(false);
        }
        return success;
      } catch (error) {
        console.error("Error saving employee:", error);
        handleAlert("error", "Something went wrong while saving employee");
        return false;
      } finally {
        employeeState.setLoading(false);
      }
    },
    [employeeState, masterDataState.roleMaster, dialogHandlers.closeDialog, handleAlert],
  );

  const deleteEmployee = useCallback(async () => {
    if (employeeState.deleteIndex === null) return;
    const employeeToDelete = employeeState.employees[employeeState.deleteIndex];
    if (!employeeToDelete?.employee_id) {
      handleAlert("error", "Invalid employee selected for deletion");
      dialogHandlers.closeDeleteDialog();
      return;
    }
    try {
      employeeState.setLoading(true);
      const response: any = await PostEmployeeDelete({
        employee_id: employeeToDelete.employee_id,
      });
      if (!response.error) {
        const updatedEmployees = employeeState.employees.filter(
          (_, i) => i !== employeeState.deleteIndex,
        );
        employeeState.setEmployees(updatedEmployees);
        GetAllEmployeeDetails();
        handleAlert("success", "Employee deleted successfully");
      } else {
        handleAlert("error", "Failed to delete employee");
      }
    } catch (error) {
      console.error("Error deleting employee:", error);
      handleAlert("error", "Failed to delete employee");
    } finally {
      employeeState.setLoading(false);
      dialogHandlers.closeDeleteDialog();
    }
  }, [employeeState, handleAlert, dialogHandlers]);

  return {
    loading:              employeeState.loading,
    dialogOpen:           employeeState.dialogOpen,
    deleteDialogOpen:     employeeState.deleteDialogOpen,
    editIndex:            employeeState.editIndex,
    employees:            displayEmployees,
    currentEmployeeData:  employeeState.currentEmployeeData,
    alert:                employeeState.alert,

    ...masterDataState,

    showWorkflowManager:    employeeState.showWorkflowManager,
    workflowData:           employeeState.workflowData,
    designationEmployeeMap: employeeState.designationEmployeeMap,
    allDesignationOptions,

    // ── SSE upload state exposed to the view ──────────────────────────────
    uploadRows,
    uploadSummary,
    isUploading,

    loadEmployeeData,
    loadMasterData,
    handleAlert,
    closeAlert,
    refreshEmployeeData,
    handleFormDataChange,
    saveEmployeeData,
    bulkUploadEmployee,
    deleteEmployee,
    downloadEmployeeTemplate,
    ...dialogHandlers,

    setShowWorkflowManager: employeeState.setShowWorkflowManager,
    setWorkflowData:        employeeState.setWorkflowData,
  };
};