import { useCallback, useEffect } from "react";
import { Employee, WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";
import { GetWorkflowSteps } from "../../../../server/api/getWorkFlowSteps";
import { PostDesignationForEmployee } from "../../../../server/api/postDesignationIds";


export const useWorkflowHandlers = (
    currentEmployeeData: Employee,
    workflowRoleIds: number[],
    setWorkflowData: (data: WorkflowRow[]) => void,
    setWorkflowRoleIds: (ids: number[]) => void,
    setShowWorkflowManager: (show: boolean) => void,
    setDesignationEmployeeMap: (map: Map<any, any>) => void,
    setLoading: (loading: boolean) => void,
    handleAlert: (type: "success" | "error", message: string) => void
) => {

    console.log("workflowRoleIds",workflowRoleIds)
    console.log("currentEmployeeData in useworkflowhandlers : ",currentEmployeeData)
    useEffect(() => {
    const fetchWorkflow = async () => {
        const steps = currentEmployeeData.workflow_steps;
        if (!steps?.length) return;

        try {
            // ── Take LATEST record per step_sequence as the step definition ──
const uniqueSteps = Array.from(
    steps.reduce((map: Map<number, any>, s: any) => {
        const existing = map.get(s.step_sequence);
        if (!existing) {
            map.set(s.step_sequence, s);
        } else {
            const existingDate = existing.effected_from
                ? new Date(existing.effected_from).getTime() : 0;
            const newDate = s.effected_from
                ? new Date(s.effected_from).getTime() : 0;
            if (newDate > existingDate) {
                map.set(s.step_sequence, s);
            }
        }
        return map;
    }, new Map()).values()
);

const mappedWorkflowData: WorkflowRow[] = uniqueSteps.flatMap((step: any) => {
    const matchingSteps = steps.filter(
        (ws: any) => ws.step_sequence === step.step_sequence
    );

    const sorted = [...matchingSteps].sort((a: any, b: any) => {
        const dateA = a.effected_from ? new Date(a.effected_from).getTime() : 0;
        const dateB = b.effected_from ? new Date(b.effected_from).getTime() : 0;
        return dateB - dateA;
    });

    return sorted.map((ws: any) => ({
        label: step.step_sequence.toString(),
        role: step.step_name?.replace(/^Approval by\s+/i, "") || "",
        workflow_name: step.workflow_name || "",
        // ✅ employee data always from ws (the individual record)
        employee: ws.employee_id || "",
        backupEmployee: ws.backup_employee_id || "",
        from: ws.effected_from || "",
        to: ws.effected_to || "",
        // ✅ role IDs always from latest step definition
        workflow_role_id: step.workflow_role_id,
        backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
        employee_workflow_role_id: ws.employee_workflow_role_id ?? undefined,
        route_through_finance_head: step.route_through_finance_head || "",
    }));
});
            // ── Take LATEST record per step_sequence as the step definition ──
            // (not just first — first might be oldest history record)
            // const uniqueSteps = Array.from(
            //     steps.reduce((map: Map<number, any>, s: any) => {
            //         const existing = map.get(s.step_sequence);
            //         if (!existing) {
            //             map.set(s.step_sequence, s);
            //         } else {
            //             // Keep the one with the latest effected_from
            //             const existingDate = existing.effected_from
            //                 ? new Date(existing.effected_from).getTime()
            //                 : 0;
            //             const newDate = s.effected_from
            //                 ? new Date(s.effected_from).getTime()
            //                 : 0;
            //             if (newDate > existingDate) {
            //                 map.set(s.step_sequence, s);
            //             }
            //         }
            //         return map;
            //     }, new Map()).values()
            // );

            // const mappedWorkflowData: WorkflowRow[] = uniqueSteps.flatMap((step: any) => {
            //     const matchingSteps = steps.filter(
            //         (ws: any) => ws.step_sequence === step.step_sequence
            //     );

            //     // Sort: latest first → group[0] = current, rest = history
            //     const sorted = [...matchingSteps].sort((a: any, b: any) => {
            //         const dateA = a.effected_from ? new Date(a.effected_from).getTime() : 0;
            //         const dateB = b.effected_from ? new Date(b.effected_from).getTime() : 0;
            //         return dateB - dateA;
            //     });

            //     return sorted.map((ws: any, i: number) => ({
            //         label: step.step_sequence.toString(),
            //         // Use step_name from the latest step definition
            //         role: step.step_name?.replace(/^Approval by\s+/i, "") || "",
            //         workflow_name: step.workflow_name || "",
            //         // ── For main row (i===0): use latest ws values ──────────
            //         // ── For history rows: use their own employee/backup ──────
            //         employee: ws.employee_id || "",
            //         backupEmployee: ws.backup_employee_id || "",
            //         from: ws.effected_from || "",
            //         to: ws.effected_to || "",
            //         // ── Always use latest step's role IDs for dropdowns ──────
            //         workflow_role_id: step.workflow_role_id,
            //         backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
            //         employee_workflow_role_id: ws.employee_workflow_role_id ?? undefined,
            //         route_through_finance_head: step.route_through_finance_head || "",
            //     }));
            // });

            // Sort by step sequence, then latest date first within step
            mappedWorkflowData.sort((a, b) => {
                const stepDiff = Number(a.label) - Number(b.label);
                if (stepDiff !== 0) return stepDiff;
                const dateA = a.from ? new Date(a.from).getTime() : 0;
                const dateB = b.from ? new Date(b.from).getTime() : 0;
                return dateB - dateA;
            });

            setWorkflowData(mappedWorkflowData);

            const roleIds = [
                ...new Set(
                    uniqueSteps.flatMap((step: any) =>
                        [step.workflow_role_id, step.backup_workflow_role_id].filter(Boolean)
                    )
                )
            ] as number[];
            setWorkflowRoleIds(roleIds);
            setShowWorkflowManager(true);

        } catch (error) {
            console.error("Error mapping workflow:", error);
            setWorkflowData([]);
            setWorkflowRoleIds([]);
        }
    };

    fetchWorkflow();
}, [
    currentEmployeeData.workflow_steps,
    setWorkflowData,
    setWorkflowRoleIds,
    setShowWorkflowManager,
]);
    // useEffect(() => {
    //             const fetchWorkflow = async () => {
    //         const steps = currentEmployeeData.workflow_steps;
    //         if (!steps?.length) return;

    //         try {
    //             // ── Step definitions come from workflow_steps itself ──────────
    //             // Get unique steps by step_sequence (these are the "definitions")
    //             const uniqueSteps = Array.from(
    //                 new Map(steps.map((s: any) => [s.step_sequence, s])).values()
    //             );

    //             const mappedWorkflowData: WorkflowRow[] = uniqueSteps.flatMap((step: any) => {
    //                 // ── Cross-reference: all historical assignments for this step
    //                 const matchingSteps = steps.filter(
    //                     (ws: any) => ws.step_sequence === step.step_sequence
    //                 );

    //                 if (matchingSteps.length > 0) {
    //                     // Each matching record = one row
    //                     // group[0] = latest (main row), group.slice(1) = HistoryAccordion
    //                     return matchingSteps.map((ws: any) => ({
    //                         label: step.step_sequence.toString(),
    //                         role: step.step_name?.replace(/^Approval by\s+/i, "") || "",
    //                         workflow_name: step.workflow_name || "",
    //                         employee: ws.employee_id || "",
    //                         backupEmployee: ws.backup_employee_id || "",
    //                         from: ws.effected_from || "",
    //                         to: ws.effected_to || "",
    //                         workflow_role_id: step.workflow_role_id,
    //                         backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
    //                         employee_workflow_role_id: ws.employee_workflow_role_id ?? undefined,
    //                         route_through_finance_head: step.route_through_finance_head || "",
    //                     }));
    //                 }

    //                 // ── No assignment yet → show empty row ───────────────────
    //                 return [{
    //                     label: step.step_sequence.toString(),
    //                     role: step.step_name?.replace(/^Approval by\s+/i, "") || "",
    //                     workflow_name: step.workflow_name || "",
    //                     employee: "",
    //                     backupEmployee: "",
    //                     from: "",
    //                     to: "",
    //                     workflow_role_id: step.workflow_role_id,
    //                     backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
    //                     employee_workflow_role_id: undefined,
    //                     route_through_finance_head: step.route_through_finance_head || "",
    //                 }];
    //             });

    //             // ── Sort: by step sequence, then latest date first within step
    //             mappedWorkflowData.sort((a, b) => {
    //                 const stepDiff = Number(a.label) - Number(b.label);
    //                 if (stepDiff !== 0) return stepDiff;
    //                 const dateA = a.from ? new Date(a.from).getTime() : 0;
    //                 const dateB = b.from ? new Date(b.from).getTime() : 0;
    //                 return dateB - dateA;
    //             });

    //             setWorkflowData(mappedWorkflowData);

    //             const roleIds = [
    //                 ...new Set(
    //                     uniqueSteps.flatMap((step: any) =>
    //                         [step.workflow_role_id, step.backup_workflow_role_id].filter(Boolean)
    //                     )
    //                 )
    //             ] as number[];
    //             setWorkflowRoleIds(roleIds);
    //             setShowWorkflowManager(true);

    //         } catch (error) {
    //             console.error("Error mapping workflow:", error);
    //             setWorkflowData([]);
    //             setWorkflowRoleIds([]);
    //         }
    //     };

    //     fetchWorkflow();
    // }, [
    //     currentEmployeeData.workflow_steps,
    //     setWorkflowData,
    //     setWorkflowRoleIds,
    //     setShowWorkflowManager,
    // ]);
    //     const fetchWorkflow = async () => {
    //         if (currentEmployeeData.workflow_steps?.length && currentEmployeeData.workflow_steps.length > 0) {
    //             try {
    //                 // const response = await GetWorkflowSteps(currentEmployeeData.grade_id.toString());
    //                 // console.log("Fetched workflow data:", response);

    //                 if (currentEmployeeData.workflow_steps) {
    //                     const mappedWorkflowData: WorkflowRow[] = currentEmployeeData.workflow_steps.flatMap((step: any) => {
    //                         const matchingSteps =
    //                             currentEmployeeData.workflow_steps?.filter(
    //                                 (ws) => ws.step_sequence === step.step_sequence
    //                             ) || [];


    //                         if (matchingSteps.length > 0) {
    //                             return matchingSteps.map((ws) => ({
    //                                 label: step.step_sequence.toString(),
    //                                 role: step.step_name.replace(/^Approval by\s+/i, ""),
    //                                 workflow_name: "",
    //                                 employee: ws.employee_id || "",
    //                                 from: ws.effected_from || "",
    //                                 to: ws.effected_to || "",
    //                                 workflow_role_id: step.workflow_role_id,
    //                                 employee_workflow_role_id: ws.employee_workflow_role_id || undefined,
    //                                 backup_workflow_role_id: ws.backup_workflow_role_id || undefined,
    //                                 backup_employee: ws.backup_employee_id || "",
    //                                 route_through_finance_head: "",
    //                             }));
    //                         }
    //                         return {
    //                             label: step.step_sequence.toString(),
    //                             role: step.step_name.replace(/^Approval by\s+/i, ""),
    //                             workflow_name: "",
    //                             employee: step.employee_id ?? "",
    //                             from: step.effected_from ?? "",
    //                             to: "",
    //                             workflow_role_id: step.workflow_role_id,
    //                             employee_workflow_role_id: step.employee_workflow_role_id ?? undefined,
    //                             route_through_finance_head: "",
    //                             backup_workflow_role_id: step.backup_workflow_role_id ?? undefined,
    //                             backup_employee: step.backup_employee_id ?? "",
    //                         };
    //                     });

    //                     mappedWorkflowData.sort((a, b) => {
    //                         const stepDiff = Number(a.label) - Number(b.label);
    //                         if (stepDiff !== 0) return stepDiff;

    //                         const dateA = a.from ? new Date(a.from).getTime() : 0;
    //                         const dateB = b.from ? new Date(b.from).getTime() : 0;
    //                         return dateB - dateA;
    //                     });

    //                     setWorkflowData(mappedWorkflowData);

    //                     const roleIds = currentEmployeeData.workflow_steps.map((step: any) => step.workflow_role_id);
    //                     setWorkflowRoleIds(roleIds);

    //                     if (currentEmployeeData.workflow_steps?.length >0) {
    //                         setShowWorkflowManager(true);
    //                     }
    //                 } else {
    //                     setWorkflowData([]);
    //                     setWorkflowRoleIds([]);
    //                 }
    //             } catch (error) {
    //                 console.error("Error fetching workflow:", error);
    //                 setWorkflowData([]);
    //                 setWorkflowRoleIds([]);
    //             }
    //         }
    //     };

    //     fetchWorkflow();
    // }, [
    //     currentEmployeeData.grade_id,
    //     currentEmployeeData.workflow_steps,
    //     setWorkflowData,
    //     setWorkflowRoleIds,
    //     setShowWorkflowManager,
    // ]);

    const postDesignationForEmployee = useCallback(async () => {
        if (!workflowRoleIds?.length) {
            return false;
        }

        try {
            setLoading(true);
            const response: any = await PostDesignationForEmployee({ designationIds: workflowRoleIds });

            if (!response.error && response.data) {
                setDesignationEmployeeMap(response.data);
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error posting designation for employee:", error);
            handleAlert("error", "Failed to assign designations");
            return false;
        } finally {
            setLoading(false);
        }
    }, [workflowRoleIds, setDesignationEmployeeMap, setLoading, handleAlert]);

    useEffect(() => {
        if (workflowRoleIds?.length) {
            postDesignationForEmployee();
        }
    }, [workflowRoleIds, postDesignationForEmployee]);

    return { postDesignationForEmployee };
};