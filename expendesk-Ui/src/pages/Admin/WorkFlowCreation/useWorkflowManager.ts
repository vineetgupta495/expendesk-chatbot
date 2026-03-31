import React, { useState, useRef, useEffect } from "react";
import { fetchWorkflowRolesAndGrades } from "./fetchdata";
import { PostWorkflowCreate } from "../../../server/api/postWorkflowCreate";
import { GetAllWorkflow } from "../../../server/api/getAllWorkflow";
import { PostWorkflowDelete } from "../../../server/api/postWorkflowDelete";
import { PostWorkflowUpdate } from "../../../server/api/postUpdateWorkflow";



interface StepData {
    role: string;
    amountThreshold: string;
    step_id?: number;
    escalationApproverRole: string;
    escalationDays: string;
}

interface WorkflowData {
    workflowName: string;
    // grade: string;
    routeThroughFinance?: string;
    steps: StepData[];
}

interface DisplayWorkflowData extends WorkflowData {
    id: number;
    _index: number;
}

interface AlertState {
    open: boolean;
    type: "success" | "error";
    message: string;
}

interface APIStepData {
    step_sequence: number;
    workflow_role_id: number;
    step_name: string;
    voucher_amount_threshold: number;
    step_id?: number;
    backup_workflow_role_id?: number;
    escalation_days?: number;
}

interface APIWorkflowResponse {
    workflow_name: string;
    // grade_id: number | null;
    steps: APIStepData[];
    workflow_id: number;
    route_through_finance_head?: string;
    escalation_days?: string; // Placeholder, as API doesn't return this
    escalation_approver_role?: string; // Placeholder, as API doesn't return this
}
export interface Designation {
    grade_id: number;
    grade_name: string;
    designation_id: number;
    designation_name: string;
    designation_description: string;
}
export const useWorkflowManager = () => {
    const [workflows, setWorkflows] = useState<DisplayWorkflowData[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [roleOptions, setRoleOptions] = useState<{ label: string; value: string }[]>([]);
    // const [gradeOptions, setGradeOptions] = useState<{ label: string; value: string }[]>([]);

    const [designation, setDesignation] = useState<Designation[]>([]);
    const [currentWorkflowData, setCurrentWorkflowData] = useState<WorkflowData>({
        workflowName: "",
        // grade: "",
        routeThroughFinance: "N",
        steps: [{ role: "", amountThreshold: "", escalationApproverRole: "", escalationDays: "" }],
    });
    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [workflowIndexToDelete, setWorkflowIndexToDelete] = React.useState<number | null>(null);

    const [alert, setAlert] = useState<AlertState>({
        open: false,
        type: "success",
        message: "",
    });

    const initialWorkflowData: WorkflowData = {
        workflowName: "",
        // grade: "",
        routeThroughFinance: "N",
        steps: [{ role: "", amountThreshold: "" , escalationApproverRole: "", escalationDays: "" }],
    };

    const hasFetched = useRef(false);

    const handleAlert = (type: "success" | "error", message: string) => {
        setAlert({ open: true, type, message });
    };

    const closeAlert = () => {
        setAlert({ ...alert, open: false });
    };

    console.log("currentWorkflowData", currentWorkflowData)

    const transformAPIWorkflowToDisplay = (apiWorkflow: APIWorkflowResponse, index: number): DisplayWorkflowData => {
        const steps: StepData[] = apiWorkflow.steps.map(step => {
            const roleOption = roleOptions.find(option =>
                Number.parseInt(option.value) === step.workflow_role_id
            );

            return {
                role: roleOption ? roleOption.value : step.workflow_role_id.toString(),
                amountThreshold: step.voucher_amount_threshold.toString(),
                step_id: step.step_id,
                escalationApproverRole: step.backup_workflow_role_id?.toString() || "", // Placeholder, as API doesn't return this
                escalationDays: step.escalation_days?.toString() || "", // Placeholder, as API doesn't return this
            };
        });

        // const gradeOption = gradeOptions.find(option =>
        //     Number.parseInt(option.value) === apiWorkflow.grade_id
        // );

        return {
            id: apiWorkflow.workflow_id,
            _index: index,
            workflowName: apiWorkflow.workflow_name,
            routeThroughFinance: apiWorkflow.route_through_finance_head ?? "N",
            // grade: gradeOption ? gradeOption.value : (apiWorkflow.grade_id?.toString() || ""),
            steps: steps
        };
    };

    const fetchExistingWorkflows = async () => {
        try {
            const response = await GetAllWorkflow();
            const data = response.data;

            if (data && data.success && Array.isArray(data.data)) {
                const transformedWorkflows = data.data.map((workflow: any, index: any) =>
                    transformAPIWorkflowToDisplay(workflow, index)
                );
                console.log("Transformed Workflows:", transformedWorkflows);
                setWorkflows(transformedWorkflows);
            }
        } catch (error) {
            console.error("Error fetching workflows:", error);
            handleAlert("error", "Failed to load existing workflows");
        }
    };


    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;

        const fetchData = async () => {
            setLoading(true);
            try {
                const { roleOptions, designation } = await fetchWorkflowRolesAndGrades();
                setRoleOptions(roleOptions);
                // setGradeOptions(gradeOptions);
                setDesignation(designation);

            } catch {
                handleAlert("error", "Failed to load data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (roleOptions.length > 0 && workflows.length === 0) {
            fetchExistingWorkflows();
        }
    }, [roleOptions]);


    const transformToAPIPayload = (workflowData: WorkflowData, editIndex: number | null) => {
        // const gradeOption = gradeOptions.find(option => option.value === workflowData.grade);
        // const gradeId = gradeOption ? Number.parseInt(gradeOption.value) : 0;

        const apiSteps: APIStepData[] = workflowData.steps
            .filter(step => step.role)
            .map((step, index) => {
                const roleOption = roleOptions.find(option => option.value === step.role);
                const workflowRoleId = roleOption ? Number.parseInt(roleOption.value) : 0;

                const stepName = roleOption ? `Approval by ${roleOption.label}` : `Step ${index + 1}`;

                return {
                    step_sequence: index + 1,
                    workflow_role_id: workflowRoleId,
                    step_name: stepName,
                    voucher_amount_threshold: Number.parseFloat(step.amountThreshold) || 0,
                    step_id: editIndex !== null
                        ? (workflowData.steps[index] as any).step_id ?? null
                        : undefined,
                    backup_workflow_role_id: Number.parseInt(step.escalationApproverRole) || 0,
                    escalation_days: Number.parseInt(step.escalationDays) || 0
                };
            });

        return {
            workflow_id: editIndex !== null ? workflows[editIndex].id : undefined,
            workflow_name: workflowData.workflowName,
            route_through_finance_head: workflowData.routeThroughFinance ?? "N",
            // grade_id: gradeId,
            steps: apiSteps,
        };
    };
    const handleAddWorkflow = () => {
        setEditIndex(null);
        setCurrentWorkflowData(initialWorkflowData);
        setDialogOpen(true);
    };

    const handleEditWorkflow = (index: number) => {
        setEditIndex(index);
        setCurrentWorkflowData(workflows[index]);
        setDialogOpen(true);
    };
    const openDeleteDialog = (index: number) => {
        setWorkflowIndexToDelete(index);
        setDeleteDialogOpen(true);
    };

    const handleCancelDelete = () => {
        setWorkflowIndexToDelete(null);
        setDeleteDialogOpen(false);
    };
    const handleDeleteWorkflow = async () => {
        if (workflowIndexToDelete === null) return;

        const workflowToDelete = workflows[workflowIndexToDelete];
        if (!workflowToDelete) return;

        const payload = { workflow_id: workflowToDelete.id };
        setLoading(true);
        console.log("Delete Payload:", payload);
        try {
            const response = await PostWorkflowDelete(payload);
            handleAlert(response.data.success ? "success" : "error", response.data.msg);
            await fetchExistingWorkflows();
        } catch (error) {
            console.error("Error deleting workflow:", error);
            handleAlert("error", "Failed to delete workflow due to network error");
        } finally {
            setLoading(false);
            setDeleteDialogOpen(false);
            setWorkflowIndexToDelete(null);
        }
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditIndex(null);
        setCurrentWorkflowData(initialWorkflowData);
    };

    const handleSaveWorkflow = async () => {
        setLoading(true);
        try {
            const apiPayload = transformToAPIPayload(currentWorkflowData, editIndex);

            console.log("API Payload:", JSON.stringify(apiPayload, null, 2));

            let response;


            if (editIndex !== null) {
                response = await PostWorkflowUpdate(apiPayload);
            } else {
                response = await PostWorkflowCreate(apiPayload);
            }
            handleAlert(response.data.success ? "success" : "error", response.data.msg);
            await fetchExistingWorkflows();
            handleCloseDialog();
        } catch (error) {
            console.error("Error saving workflow:", error);
            handleAlert("error", "Failed to save workflow");
        } finally {
            setLoading(false);
        }
    };
    const handleFormDataChange = (data: WorkflowData) => {
        setCurrentWorkflowData(data);
    };

    return {
        workflows,
        dialogOpen,
        editIndex,
        loading,
        roleOptions,
        // gradeOptions,
        currentWorkflowData,
        alert,
        deleteDialogOpen,
        initialWorkflowData,
        designation,
        handleAddWorkflow,
        handleEditWorkflow,
        handleDeleteWorkflow,
        handleCancelDelete,
        openDeleteDialog,
        handleCloseDialog,
        handleSaveWorkflow,
        handleFormDataChange,
        closeAlert,
        fetchExistingWorkflows,
    };
};