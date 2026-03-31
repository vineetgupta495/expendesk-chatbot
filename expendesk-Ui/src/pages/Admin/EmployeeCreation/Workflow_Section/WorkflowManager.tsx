// import React, { useEffect, useRef, useState } from "react";
// import {
//   Grid,
//   Box,
//   Typography,
//   Divider,
// } from "@mui/material";
// import CustomDropdown from "../../../../components/InputFields/SelectDropDownField";
// import CustomDatePicker from "../../../../components/InputFields/InputDateField";
// import HistoryAccordion from "./HistoryAccordion";
// import { WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";
// import { useTheme } from "@mui/material/styles";
// import { theme } from "../../../../theme";
// import { useTranslation } from "react-i18next";
// import { Checkbox, FormControlLabel } from "@mui/material";
// import { DisplayEmployeeData } from "../useEmployeeColumns";
// import { GetAllWorkflowPackages } from "../../../../server/api/getAllWorkflowPackages";
// import { GetAllWorkflow } from "../../../../server/api/getAllWorkflow";
// import { GetAllWorkflowroles } from "../../../../server/api/getAllWorkFlowroles";
// import { PostDesignationForEmployee } from "../../../../server/api/postDesignationIds";
// export interface InitialData {
//   employee_name: string;
//   employee_code: string;
//   employee_id?: any;
//   email_id: string;
//   password: string;
//   city_id: string | number;
//   grade_id: string | number;
//   designation_id: string | number;
//   department_id: string | number;
//   role_ids: (string | number)[];
// }

// interface WorkflowManagerProps {
//   workflowData: WorkflowRow[];
//   setWorkflowData: React.Dispatch<React.SetStateAction<WorkflowRow[]>>;
//   employeeOptions: any[];
//   employees: DisplayEmployeeData[];
//   initialData: InitialData;
//   // handleEmployeeChange: (index: number, value: string | number) => void;
//   handleEmployeeChange: (
//   index: number,
//   value: string | number,
//   type?: "main" | "backup"
// ) => void;
//   handleDateChange: (
//     index: number,
//     field: "from" | "to",
//     value: string
//   ) => void;
//   editIndex: any,
//   onDefaultValidFromUsed?: (index: number) => void;
//   onUserChangedDate?: any
// }

// const headerStyle = {
//   fontWeight: 600,
//   backgroundColor: theme.palette.secondary.light,
//   py: 0.8,
//   px: 1.5,
//   fontSize: "0.8rem",
//   color: theme.palette.getContrastText(theme.palette.secondary.light),
// };

// const cellText = {
//   fontSize: "0.8rem",
//   color: "#333",
// };
// export interface Option {
//   label: string;
//   value: string;
// }
// const WorkflowManager: React.FC<WorkflowManagerProps> = ({
//   workflowData,
//   setWorkflowData,
//   employeeOptions,
//   initialData,
//   handleEmployeeChange,
//   handleDateChange,
//   editIndex,
//   employees,
//   onDefaultValidFromUsed,
//   onUserChangedDate
// }) => {
//   const theme = useTheme();
//   const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({});
//   const { t } = useTranslation();
//   const initialFromDatesRef = useRef<Record<number, Date>>({});
// const [selectedWorkflow, setSelectedWorkflow] = useState<string | number>("");
//   const [financeHeadEmployee, setFinanceHeadEmployee] = useState<string | number>("");
// const [allWorkflows, setAllWorkflows] = useState<any[]>([]);
// const [dynamicWorkflowData, setDynamicWorkflowData] = useState<WorkflowRow[]>([]);
// const [designations, setDesignations] = useState<any[]>([]);
// const [designationEmployees, setDesignationEmployees] = useState<any[]>([]);
//  // ── Workflow name dropdown state ──────────────────────────────────────────

//   const [workflowNameOptions, setWorkflowNameOptions] = useState<{ value: string | number; label: string; routeThroughFinance?: string }[]>([]);
//   const [workflowNamesLoading, setWorkflowNamesLoading] = useState(false);

//   useEffect(() => {
//     const dates: Record<number, Date> = {};
//     workflowData.forEach((row, index) => {
//       dates[index] = row.from ? new Date(row.from) : new Date();
//     });
//     initialFromDatesRef.current = dates;
//   }, [workflowData]);

//   const handleGetDesignations = async () => {
//     try {
//       const response = await GetAllWorkflowroles();
//       if (response?.data?.success) {
//          const designations: Option[] = response.data?.data.map((role: any) => ({
//             label: role.designation_description,
//             value: role.designation_id.toString(),
//           }));
//         setDesignations(designations);
//       }

//           // const rolesResponse = await GetAllWorkflowroles();
//           // const rolesData = rolesResponse.data?.data || [];
//           // const roleOptions: Option[] = rolesData.map((role: any) => ({
//           //   label: role.designation_description,
//           //   value: role.designation_id.toString(),
//           // }));
//     } catch (error) {
//       console.error("Failed to fetch designations:", error);
//     }
//   };
// useEffect(() => {
//   const fetchWorkflowNames = async () => {
//     setWorkflowNamesLoading(true);
//     try {
//       const response = await GetAllWorkflowPackages();

//       console.log("Workflow packages response:", response);

//       if (response?.data?.success) {
//         const workflowList = response.data.data;

//         const options = workflowList
//           .filter((item: any) => item.is_active === "Y") // optional
//           .map((item: any) => ({
//             value: item.workflow_id,
//             label: item.workflow_description,
//             routeThroughFinance: item.route_through_finance
//           }));

//         setWorkflowNameOptions(options);
//       }
//     } catch (error) {
//       console.error("Failed to fetch workflow names:", error);
//     } finally {
//       setWorkflowNamesLoading(false);
//     }
//   };

//   fetchWorkflowNames();
// }, []);
// useEffect(() => {
//   const fetchWorkflows = async () => {
//     try {
//       const response = await GetAllWorkflow();

//       if (response?.data?.success) {
//         const workflows = response.data.data;
// console.log("All workflows:", workflows);
//         setAllWorkflows(workflows);

//         // const options = workflows.map((wf: any) => ({
//         //   value: wf.workflow_id,
//         //   label: wf.workflow_name,
//         //   routeThroughFinance: wf.route_through_finance_head
//         // }));

//         // setWorkflowNameOptions(options);
//       }
//     } catch (error) {
//       console.error("Failed to fetch workflows:", error);
//     }
//   };

//   fetchWorkflows();
//   handleGetDesignations();
// }, [selectedWorkflow]);
// console.log("allWorkflowsroles", designations)

//   // const groupedByLabel = workflowData.reduce(
//   //   (acc: any, row: WorkflowRow, originalIndex: number) => {
//   //     if (!acc[row.label]) {
//   //       acc[row.label] = [];
//   //     }
//   //     acc[row.label].push({ ...row, originalIndex });
//   //     return acc;
//   //   },
//   //   {}
//   // );

//   console.log("workflowData", workflowData)
//   console.log("employeeOptions", employeeOptions)

//   console.log("employees", employees)

//   // const sortedData = Object.keys(groupedByLabel).map((label) => {
//   //   const group = groupedByLabel[label];
//   //   group.sort(
//   //     (a: any, b: any) =>
//   //       new Date(b.from).getTime() - new Date(a.from).getTime()
//   //   );
//   //   return {
//   //     label,
//   //     latest: group[0],
//   //     history: group.slice(1),
//   //   };
//   // });

//   // const getEmployeeOptionsForLevel = (workflowRoleId: number) => {
//   //   const roleData = employeeOptions?.find(
//   //     (item: any) => item.designation_id === workflowRoleId
//   //   );

//   //   if (!roleData) return [];

//   //   const filteredEmployees = roleData.employees?.filter(
//   //     (emp: any) => emp.employee_id !== initialData.employee_id
//   //   );

//   //   return (
//   //     filteredEmployees?.map((emp: any) => ({
//   //       value: emp.employee_id,
//   //       label: emp.name,
//   //     })) || []
//   //   );
//   // };
// const getEmployeeOptionsForLevel = (designationId: number) => {

//   const roleData = designationEmployees?.find(
//     (item: any) =>
//       Number(item.designation_id) === Number(designationId)
//   );

//   if (!roleData) return [];

//   return roleData.employees
//     ?.filter(
//       (emp: any) =>
//         emp.employee_id !== initialData.employee_id
//     )
//     ?.map((emp: any) => ({
//       value: emp.employee_id,
//       label: emp.name
//     })) || [];
// };
//   const toggleAccordion = (label: string) => {
//     setExpandedAccordions((prev) => ({
//       ...prev,
//       [label]: !prev[label],
//     }));
//   };

//   // useEffect(() => {
//   //   sortedData.forEach((group) => {
//   //     const latest = group.latest;
//   //     if (!latest.from && onDefaultValidFromUsed) {
//   //       onDefaultValidFromUsed(latest.originalIndex);
//   //     }
//   //   });
//   // }, [workflowData]);
// const selectedWorkflowObj = allWorkflows.find(
//   (wf) => wf.workflow_id === selectedWorkflow
// );

// useEffect(() => {
//   if (!selectedWorkflowObj) return;
//   console.log("selectedWorkflowObj", selectedWorkflowObj);
//   const mapped = selectedWorkflowObj.steps
//     .slice()
//     .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
//     .map((step: any) => ({
//       label: step.step_sequence.toString(),
//       role: step.step_name.replace("Approval by ", ""),
//       workflow_name: selectedWorkflowObj.workflow_name,

//       workflow_role_id: step.workflow_role_id,
//       backup_workflow_role_id: step.backup_workflow_role_id?.toString() || "",

//       employee: step.employee_id ?? "",
//       backupEmployee: step.backup_employee_id ?? "",
//       from: step.effected_from ?? "",
//       to: step.effected_to ?? ""
//     }));

//   setWorkflowData(mapped);

// }, [selectedWorkflowObj]);
// useEffect(() => {
//   if (!selectedWorkflowObj) return;

//   // Collect all designation IDs (main + backup)
//   const designationIds = [
//     ...new Set(
//       selectedWorkflowObj.steps.flatMap((step: any) => [
//         step.workflow_role_id,
//         step.backup_workflow_role_id
//       ]).filter(Boolean)
//     )
//   ];

//   const fetchEmployees = async () => {
//     try {
//       const response = await PostDesignationForEmployee({
//         designationIds
//       });

//       if (response?.data?.success) {
//         setDesignationEmployees(response.data.data);
//       }
//     } catch (error) {
//       console.error("Failed to fetch employees:", error);
//     }
//   };

//   fetchEmployees();

// }, [selectedWorkflowObj]);
//   return (
//     <Grid item xs={12}>
//       <Box
//         sx={{
//           p: 1.3,
//           borderRadius: 3,
//           background: theme.palette.background.paper,
//           boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
//           border: `1px solid ${theme.palette.divider}`,
//         }}
//       >
//         <Box
//           sx={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             mb: 1,
//             px: 1
//           }}
//         >
//           {/* Workflow Name */}
//           <Box sx={{ minWidth: 250 }}>
//   <CustomDropdown
//     label={t("employeeCreation.Workflowname")}
//     name="workflow_name"
//     value={selectedWorkflow}
//     onChange={(e: any) => {
//       const value = e.target.value;
//       setSelectedWorkflow(value);

//       // Optional: auto update finance checkbox based on selected workflow
//       const selectedObj = workflowNameOptions.find(
//         (wf) => wf.value === value
//       );

//       if (selectedObj) {
//         console.log("Selected Workflow:", selectedObj);
//       }
//     }}
//     options={workflowNameOptions}
//     fullWidth
//     inputPadding="4px"
//     disabled={workflowNamesLoading}
//   />
// </Box>
//           {/* <Typography
//             variant="body2"
//             sx={{
//               px: 2,
//               py: 1,
//               borderRadius: 1,
//               fontWeight: 600,
//               backgroundColor: theme.palette.secondary.light,
//               color: theme.palette.getContrastText(theme.palette.secondary.light),
//             }}
//           >
//             {t("employeeCreation.Workflowname")}:{" "}
//             <strong>{workflowData[0]?.workflow_name || "Workflow"}</strong>
//           </Typography> */}

//           {/* Route through finance checkbox */}
//           <FormControlLabel
//             sx={{
//               ml: 2,
//               mr: 1,
//               "& .MuiFormControlLabel-label": {
//                 fontSize: "13px",
//                 fontWeight: 500,
//               }
//             }}
//             control={
//               <Checkbox
//                 checked={workflowNameOptions.find(wf => wf.value === selectedWorkflow)?.routeThroughFinance === "Y"}
//                 color="primary"
//                 size="small"
//               />
//             }
//             label={
//               t("WorkflowCreation.RouteThroughFinance") ||
//               "Route through finance"
//             }
//           />
//         </Box>

//         <Grid container sx={{ ...headerStyle, borderRadius: "4px 4px 0 0" }}>
//           <Grid item xs={1}>
//             {t("employeeCreation.Level")}
//           </Grid>
//           <Grid item xs={2}>
//             {t("employeeCreation.Role")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.Employee")}
//           </Grid>
//           <Grid item xs={2}>
//             {t("employeeCreation.EscalationRole")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.EscalationEmployee")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.EffectiveFrom")}
//           </Grid>
//         </Grid>

//         <Divider sx={{ mb: 0.5 }} />

//         {/* {sortedData.map((group, groupIndex) => {
//           const { label, latest, history } = group;
//           console.log("sortedData", sortedData)
//           let filteredOptions = [];
//           const isFinanceHead = latest.isFinanceHead;

//           if (latest.role === "Finance Head") {
//             filteredOptions =
//               employees
//                 ?.filter(
//                   (emp) =>
//                     emp.designation_name?.trim().toLowerCase() ===
//                     "finance head" &&
//                     emp.employee_id !== initialData.employee_id
//                 )
//                 ?.map((emp) => ({
//                   value: emp.employee_id,
//                   label: emp.employee_name,
//                 })) || [];
//           } else {
//             filteredOptions = getEmployeeOptionsForLevel(
//               latest.workflow_role_id
//             );
//           }
//           // const filteredOptions = getEmployeeOptionsForLevel(
//           //   latest.workflow_role_id
//           // );
//           const today = new Date();
//           const currentYear = today.getFullYear();
//           const currentMonth = today.getMonth() + 1;
//           const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
//           const defaultValidFrom = new Date(fyStartYear, 3, 1);
//           const actualIndex = latest.originalIndex;
//           if (!latest.from) {
//             const formatted = defaultValidFrom.toISOString().split("T")[0];
//             handleDateChange(actualIndex, "from", formatted);
//             if (onDefaultValidFromUsed) {
//               onDefaultValidFromUsed(actualIndex);
//             }
//           }
//           return (
//             <Box key={`group-${label}`}>
//               <Grid
//                 container
//                 alignItems="center"
//                 sx={{
//                   backgroundColor: groupIndex % 2 === 0 ? theme.palette.background.default : theme.palette.action.hover,
//                   transition: "background-color 0.2s",
//                   "&:hover": { backgroundColor: theme.palette.action.selected },
//                   borderBottom: `1px solid ${theme.palette.divider}`,
//                   py: 1
//                 }}
//               >
//                 <Grid item xs={1.5}>
//                   <Typography sx={{ ...cellText, pl: 2 }}>
//                     {latest.label}
//                   </Typography>
//                 </Grid>
//                 <Grid item xs={2}>
//                   <Typography sx={cellText}>{latest.role}</Typography>
//                 </Grid>
//                 <Grid item xs={3.5}>
//                   <Box sx={{ position: "relative", width: "85%" }}>
//                     <CustomDropdown
//                       label=""
//                       name={`employee-${label}`}
//                       value={
//                         isFinanceHead
//                           ? financeHeadEmployee
//                           : latest.employee || ""
//                       }
//                       onChange={(e) => {
//                         if (isFinanceHead) {
//                           setFinanceHeadEmployee(e.target.value);
//                         } else {
//                           handleEmployeeChange(actualIndex, e.target.value);
//                         }
//                       }}
//                       options={filteredOptions}
//                       fullWidth
//                       inputPadding="3px"
//                     />
//                     {`${initialData.employee_name}-${initialData.employee_code}` ===
//                       latest.employee && (
//                         <Box
//                           sx={{
//                             position: "absolute",
//                             top: -5,
//                             right: -5,
//                             backgroundColor: "#4caf50",
//                             color: "white",
//                             borderRadius: "50%",
//                             width: 14,
//                             height: 14,
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             fontSize: "9px",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           ✓
//                         </Box>
//                       )}
//                   </Box>
//                 </Grid>
//                 <Grid item xs={2.5}>
//                   <CustomDatePicker
//                     label=""
//                     value={latest.from ? new Date(latest.from) : defaultValidFrom}
//                     onChange={(newValue: any) => {
//                       if (newValue) {
//                         const formatted = newValue.toISOString().split("T")[0];
//                         handleDateChange(actualIndex, "from", formatted);
//                         if (onUserChangedDate) {
//                           onUserChangedDate();
//                         }
//                       }
//                     }}
//                     inputPadding="3px"
//                     format="dd-MM-yyyy"
//                   />
//                 </Grid>
//               </Grid>

//               {history.length > 0 && (
//                 <Box
//                   sx={{
//                     transition: "padding-bottom 0.3s ease",
//                     pb: expandedAccordions[label] ? 1.5 : 0,
//                   }}
//                 >
//                   <HistoryAccordion
//                     label={label}
//                     history={history}
//                     expanded={expandedAccordions[label] || false}
//                     toggleAccordion={toggleAccordion}
//                     groupIndex={groupIndex}
//                     totalGroups={sortedData.length}
//                     employeeOptions={employeeOptions}
//                   />
//                 </Box>
//               )}
//             </Box>
//           );
//         })} */}
// {selectedWorkflowObj?.steps
//   ?.slice()
//   .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
//   .map((step: any, index: number) => {

//     const level = step.step_sequence;
//     const roleName = step.step_name.replace("Approval by ", "");

//     const escalationRoleName =
//       designations?.find(
//         (r: any) =>
//           Number(r.value) === Number(step.backup_workflow_role_id)
//       )?.label || "-";

//     const rowData = workflowData[index] || {};
//     const actualIndex = index;

//     /* ---------------- Employee Options ---------------- */

//     const employeeOptions = getEmployeeOptionsForLevel(
//       step.workflow_role_id
//     );

//     const escalationEmployeeOptions = step.backup_workflow_role_id
//       ? getEmployeeOptionsForLevel(step.backup_workflow_role_id)
//       : [];

//     /* ---------------- Default FY Date ---------------- */

//     const today = new Date();
//     const currentYear = today.getFullYear();
//     const currentMonth = today.getMonth() + 1;
//     const fyStartYear =
//       currentMonth <= 3 ? currentYear - 1 : currentYear;

//     const defaultValidFrom = new Date(fyStartYear, 3, 1);

//     if (!rowData?.from) {
//       const formatted =
//         defaultValidFrom.toISOString().split("T")[0];

//       handleDateChange(actualIndex, "from", formatted);

//       if (onDefaultValidFromUsed) {
//         onDefaultValidFromUsed(actualIndex);
//       }
//     }

//     return (
//       <Box key={`step-${level}`}>
//         <Grid
//           container
//           alignItems="center"
//           sx={{
//             backgroundColor:
//               index % 2 === 0
//                 ? theme.palette.background.default
//                 : theme.palette.action.hover,
//             borderBottom: `1px solid ${theme.palette.divider}`,
//             py: 1,
//           }}
//         >
//           {/* Level */}
//           <Grid item xs={1}>
//             <Typography sx={{ ...cellText, pl: 2 }}>
//               {level}
//             </Typography>
//           </Grid>

//           {/* Role */}
//           <Grid item xs={2}>
//             <Typography sx={cellText}>
//               {roleName}
//             </Typography>
//           </Grid>

//           {/* Employee */}
//           <Grid item xs={2.3}>
//             <Box sx={{ width: "85%" }}>
//               <CustomDropdown
//                 label=""
//                 name={`employee-${level}`}
//                 value={rowData?.employee || ""}
//                 // onChange={(e) =>
//                 //   handleEmployeeChange(
//                 //     actualIndex,
//                 //     e.target.value
//                 //   )
//                 // }
//                 onChange={(e) =>
//   handleEmployeeChange(
//     actualIndex,
//     e.target.value,
//     "main"
//   )
// }
//                 options={employeeOptions}
//                 fullWidth
//                 inputPadding="3px"
//               />
//             </Box>
//           </Grid>

//           {/* Escalation Role */}
//           <Grid item xs={2}>
//             <Typography sx={cellText}>
//               {escalationRoleName}
//             </Typography>
//           </Grid>

//           {/* Escalation Employee */}
//           <Grid item xs={2.3}>
//             <Box sx={{ width: "85%" }}>

//               <CustomDropdown
//                 label=""
//                 name={`escalation-employee-${level}`}
//                 value={rowData?.backupEmployee || ""}
//                 // onChange={(e) =>
//                 //   handleEmployeeChange(
//                 //     actualIndex,
//                 //     {
//                 //       type: "backup",
//                 //       value: e.target.value
//                 //     }
//                 //   )
//                 // }
//                 onChange={(e) =>
//   handleEmployeeChange(
//     actualIndex,
//     e.target.value,
//     "backup"
//   )
// }
//                 options={escalationEmployeeOptions}
//                 fullWidth
//                 inputPadding="3px"
//                 disabled={!step.backup_workflow_role_id}
//               />
//             </Box>
//           </Grid>

//           {/* Effective From */}
//           <Grid item xs={2}>
//             <CustomDatePicker
//               label=""
//               value={
//                 rowData?.from
//                   ? new Date(rowData.from)
//                   : defaultValidFrom
//               }
//               onChange={(newValue: any) => {
//                 if (newValue) {
//                   const formatted =
//                     newValue.toISOString().split("T")[0];

//                   handleDateChange(
//                     actualIndex,
//                     "from",
//                     formatted
//                   );

//                   if (onUserChangedDate) {
//                     onUserChangedDate();
//                   }
//                 }
//               }}
//               inputPadding="3px"
//               format="dd-MM-yyyy"
//             />
//           </Grid>
//         </Grid>
//       </Box>
//     );
//   })}
//       </Box>
//     </Grid>
//   );
// };

// export default WorkflowManager;

// import React, { useEffect, useRef, useState } from "react";
// import {
//   Grid,
//   Box,
//   Typography,
//   Divider,
// } from "@mui/material";
// import CustomDropdown from "../../../../components/InputFields/SelectDropDownField";
// import CustomDatePicker from "../../../../components/InputFields/InputDateField";
// import HistoryAccordion from "./HistoryAccordion";
// import { WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";
// import { useTheme } from "@mui/material/styles";
// import { theme } from "../../../../theme";
// import { useTranslation } from "react-i18next";
// import { Checkbox, FormControlLabel } from "@mui/material";
// import { DisplayEmployeeData } from "../useEmployeeColumns";
// import { GetAllWorkflowPackages } from "../../../../server/api/getAllWorkflowPackages";
// import { GetAllWorkflow } from "../../../../server/api/getAllWorkflow";
// import { GetAllWorkflowroles } from "../../../../server/api/getAllWorkFlowroles";
// import { PostDesignationForEmployee } from "../../../../server/api/postDesignationIds";

// export interface WorkflowStepData {
//   employee_workflow_role_id: number;
//   step_sequence: number;
//   workflow_role_id: number;
//   employee_id: number;
//   backup_workflow_role_id?: number;
//   backup_employee_id?: number;
//   effected_from: string;
//   effected_to?: string;
// }

// export interface InitialData {
//   employee_name: string;
//   employee_code: string;
//   employee_id?: any;
//   email_id: string;
//   password: string;
//   city_id: string | number;
//   grade_id: string | number;
//   designation_id: string | number;
//   department_id: string | number;
//   workflow_id?: string | number | undefined;
//   role_ids: (string | number)[];
//   workflow_steps?: WorkflowStepData[]; // ✅ existing employee workflow data
// }

// interface WorkflowManagerProps {
//   workflowData: WorkflowRow[];
//   setWorkflowData: React.Dispatch<React.SetStateAction<WorkflowRow[]>>;
//   employeeOptions: any[];
//   employees: DisplayEmployeeData[];
//   initialData: InitialData;
//   handleEmployeeChange: (
//     index: number,
//     value: string | number,
//     type?: "main" | "backup"
//   ) => void;
//   handleDateChange: (
//     index: number,
//     field: "from" | "to",
//     value: string
//   ) => void;
//    onWorkflowSelect?: (workflowId: string | number) => void;
//   editIndex: any;
//   onDefaultValidFromUsed?: (index: number) => void;
//   onUserChangedDate?: any;
// }

// const headerStyle = {
//   fontWeight: 600,
//   backgroundColor: theme.palette.secondary.light,
//   py: 0.8,
//   px: 1.5,
//   fontSize: "0.8rem",
//   color: theme.palette.getContrastText(theme.palette.secondary.light),
// };

// const cellText = {
//   fontSize: "0.8rem",
//   color: "#333",
// };

// export interface Option {
//   label: string;
//   value: string;
// }

// const WorkflowManager: React.FC<WorkflowManagerProps> = ({
//   workflowData,
//   setWorkflowData,
//   employeeOptions,
//   initialData,
//   handleEmployeeChange,
//   handleDateChange,
//   editIndex,
//   employees,
//   onDefaultValidFromUsed,
//   onUserChangedDate,
//   onWorkflowSelect
// }) => {
//   const theme = useTheme();
//   const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({});
//   const { t } = useTranslation();
//   const initialFromDatesRef = useRef<Record<number, Date>>({});

//   const [selectedWorkflow, setSelectedWorkflow] = useState<string | number>("");
//   const [financeHeadEmployee, setFinanceHeadEmployee] = useState<string | number>("");
//   const [allWorkflows, setAllWorkflows] = useState<any[]>([]);
//   const [dynamicWorkflowData, setDynamicWorkflowData] = useState<WorkflowRow[]>([]);
//   const [designations, setDesignations] = useState<any[]>([]);
//   const [designationEmployees, setDesignationEmployees] = useState<any[]>([]);
//   const [workflowNameOptions, setWorkflowNameOptions] = useState<
//     { value: string | number; label: string; routeThroughFinance?: string }[]
//   >([]);
//   const [workflowNamesLoading, setWorkflowNamesLoading] = useState(false);

//   // ✅ Prevents re-triggering pre-populate after first match
//   const hasPrePopulated = useRef(false);
// console.log('workflow in workflowmanager : ', workflowData)
//   useEffect(() => {
//     const dates: Record<number, Date> = {};
//     workflowData.forEach((row, index) => {
//       dates[index] = row.from ? new Date(row.from) : new Date();
//     });
//     initialFromDatesRef.current = dates;
//   }, [workflowData]);

//   const handleGetDesignations = async () => {
//     try {
//       const response = await GetAllWorkflowroles();
//       if (response?.data?.success) {
//         const designations: Option[] = response.data?.data.map((role: any) => ({
//           label: role.designation_description,
//           value: role.designation_id.toString(),
//         }));
//         setDesignations(designations);
//       }
//     } catch (error) {
//       console.error("Failed to fetch designations:", error);
//     }
//   };

//   // ✅ Fetch workflow packages (dropdown labels) — once on mount
//   useEffect(() => {
//     const fetchWorkflowNames = async () => {
//       setWorkflowNamesLoading(true);
//       try {
//         const response = await GetAllWorkflowPackages();
//         console.log("Workflow packages response:", response);
//         if (response?.data?.success) {
//           const workflowList = response.data.data;
//           const options = workflowList
//             .filter((item: any) => item.is_active === "Y")
//             .map((item: any) => ({
//               value: item.workflow_id,
//               label: item.workflow_description,
//               routeThroughFinance: item.route_through_finance,
//             }));
//           setWorkflowNameOptions(options);
//         }
//       } catch (error) {
//         console.error("Failed to fetch workflow names:", error);
//       } finally {
//         setWorkflowNamesLoading(false);
//       }
//     };
//     fetchWorkflowNames();
//   }, []);

//   // ✅ Fetch all workflows with steps — ONCE on mount only (removed selectedWorkflow dep)
//   useEffect(() => {
//     const fetchWorkflows = async () => {
//       try {
//         const response = await GetAllWorkflow();
//         if (response?.data?.success) {
//           const workflows = response.data.data;
//           console.log("All workflows:", workflows);
//           setAllWorkflows(workflows);
//         }
//       } catch (error) {
//         console.error("Failed to fetch workflows:", error);
//       }
//     };

//     fetchWorkflows();
//     handleGetDesignations();
//   }, []); // ✅ empty — runs once only, not on every selectedWorkflow change

//   console.log("allWorkflowsroles", designations);

//   const getEmployeeOptionsForLevel = (designationId: number) => {
//     const roleData = designationEmployees?.find(
//       (item: any) => Number(item.designation_id) === Number(designationId)
//     );
//     if (!roleData) return [];
//     return (
//       roleData.employees
//         ?.filter((emp: any) => emp.employee_id !== initialData.employee_id)
//         ?.map((emp: any) => ({
//           value: emp.employee_id,
//           label: emp.name,
//         })) || []
//     );
//   };

//   const toggleAccordion = (label: string) => {
//     setExpandedAccordions((prev) => ({
//       ...prev,
//       [label]: !prev[label],
//     }));
//   };

//   const selectedWorkflowObj = allWorkflows.find(
//     (wf) => wf.workflow_id === selectedWorkflow
//   );

//   // ✅ Pre-populate selectedWorkflow on EDIT using initialData.workflow_steps
//   // useEffect(() => {
//   //   if (
//   //     editIndex !== null &&
//   //     !hasPrePopulated.current &&
//   //     allWorkflows.length > 0 &&
//   //     initialData?.workflow_steps &&
//   //     initialData.workflow_steps.length > 0
//   //   ) {
//   //     const existingRoleIds = initialData.workflow_steps.map(
//   //       (ws) => ws.workflow_role_id
//   //     );

//   //     const matchedWorkflow = allWorkflows.find((wf) =>
//   //       wf.steps?.some((step: any) =>
//   //         existingRoleIds.includes(step.workflow_role_id)
//   //       )
//   //     );

//   //     if (matchedWorkflow) {
//   //       hasPrePopulated.current = true;
//   //       setSelectedWorkflow(matchedWorkflow.workflow_id);
//   //     }
//   //   }
//   // }, [editIndex, allWorkflows, initialData]);

//   // ✅ Reset when dialog closes (add new mode)
//   useEffect(() => {
//     if (editIndex === null) {
//       hasPrePopulated.current = false;
//       setSelectedWorkflow("");
//       setDesignationEmployees([]);
//     }
//   }, [editIndex]);
// // ── Map selectedWorkflowObj steps → workflowData with full history ────────
// useEffect(() => {
//   if (!selectedWorkflowObj) return;

//   const isEditMode = editIndex !== null;
//   const existingSteps: WorkflowStepData[] = initialData?.workflow_steps || [];

//   const mappedWorkflowData: WorkflowRow[] = selectedWorkflowObj.steps
//     .slice()
//     .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
//     .flatMap((step: any) => {
//       // ── Cross-reference: ALL historical assignments for this step ────
//       const matchingSteps = isEditMode
//         ? existingSteps.filter((ws) => ws.step_sequence === step.step_sequence)
//         : [];

//       if (matchingSteps.length > 0) {
//         // Sort latest first so groupedByLabel picks group[0] as current
//         // and group.slice(1) feeds into HistoryAccordion
//         const sorted = [...matchingSteps].sort((a, b) => {
//           const dateA = a.effected_from ? new Date(a.effected_from).getTime() : 0;
//           const dateB = b.effected_from ? new Date(b.effected_from).getTime() : 0;
//           return dateB - dateA;
//         });

//         return sorted.map((ws) => ({
//           label: step.step_sequence.toString(),
//           role: step.step_name.replace("Approval by ", ""),
//           workflow_name: selectedWorkflowObj.workflow_name,
//           workflow_role_id: step.workflow_role_id,
//           backup_workflow_role_id: step.backup_workflow_role_id?.toString() || "",
//           employee_workflow_role_id: ws.employee_workflow_role_id ?? undefined,
//           employee: ws.employee_id ?? "",
//           backupEmployee: ws.backup_employee_id ?? "",
//           from: ws.effected_from ?? "",
//           to: ws.effected_to ?? "",
//         }));
//       }

//       // ── No assignment yet → empty row so step still appears ─────────
//       return [{
//         label: step.step_sequence.toString(),
//         role: step.step_name.replace("Approval by ", ""),
//         workflow_name: selectedWorkflowObj.workflow_name,
//         workflow_role_id: step.workflow_role_id,
//         backup_workflow_role_id: step.backup_workflow_role_id?.toString() || "",
//         employee_workflow_role_id: undefined,
//         employee: "",
//         backupEmployee: "",
//         from: "",
//         to: "",
//       }];
//     });

//   setWorkflowData(mappedWorkflowData);
// }, [selectedWorkflowObj]); // ✅ do NOT add initialData — causes infinite loop

// //   // ✅ Map selectedWorkflowObj steps → workflowData, pre-filling employee data in edit mode
// // useEffect(() => {
// //   if (!selectedWorkflowObj) return;

// //   const isEditMode = editIndex !== null;
// //   const existingSteps: WorkflowStepData[] = initialData?.workflow_steps || [];

// //   const mapped = selectedWorkflowObj.steps
// //     .slice()
// //     .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
// //     .map((step: any) => {

// //       // ✅ match by step_sequence — more reliable than workflow_role_id
// //       const existingStep = isEditMode
// //         ? existingSteps.find((ws) => ws.step_sequence === step.step_sequence)
// //         : undefined;

// //       return {
// //         label: step.step_sequence.toString(),
// //         role: step.step_name.replace("Approval by ", ""),
// //         workflow_name: selectedWorkflowObj.workflow_name,
// //         workflow_role_id: step.workflow_role_id,
// //         backup_workflow_role_id: step.backup_workflow_role_id?.toString() || "",
// //         employee_workflow_role_id: existingStep?.employee_workflow_role_id ?? undefined,
// //         // ✅ pre-fill from existing data in edit mode
// //         employee: existingStep?.employee_id ?? "",
// //         backupEmployee: existingStep?.backup_employee_id ?? "",
// //         from: existingStep?.effected_from ?? "",
// //         to: existingStep?.effected_to ?? "",
// //       };
// //     });

// //   setWorkflowData(mapped);
// // }, [selectedWorkflowObj]); // ✅ do NOT add initialData here — causes infinite loop

//   // ✅ Fetch employees by designation IDs when workflow selected
//   useEffect(() => {
//     if (!selectedWorkflowObj) return;

//     const designationIds = [
//       ...new Set(
//         selectedWorkflowObj.steps
//           .flatMap((step: any) => [step.workflow_role_id, step.backup_workflow_role_id])
//           .filter(Boolean)
//       ),
//     ];

//     const fetchEmployees = async () => {
//       try {
//         const response = await PostDesignationForEmployee({ designationIds });
//         if (response?.data?.success) {
//           setDesignationEmployees(response.data.data);
//         }
//       } catch (error) {
//         console.error("Failed to fetch employees:", error);
//       }
//     };

//     fetchEmployees();
//   }, [selectedWorkflowObj]);
// // ✅ Pre-populate selectedWorkflow on EDIT using initialData.workflow_id directly
// useEffect(() => {
//   if (
//     editIndex !== null &&
//     !hasPrePopulated.current &&
//     allWorkflows.length > 0 &&
//     initialData?.workflow_id  // ✅ use workflow_id directly
//   ) {
//     const workflowId = Number(initialData.workflow_id);
//     const matchedWorkflow = allWorkflows.find(
//       (wf) => wf.workflow_id === workflowId
//     );

//     if (matchedWorkflow) {
//       hasPrePopulated.current = true;
//       setSelectedWorkflow(matchedWorkflow.workflow_id); // ✅ sets dropdown value
//     }
//   }
// }, [editIndex, allWorkflows, initialData?.workflow_id]); // ✅ depend on workflow_id
//   return (
//     <Grid item xs={12}>
//       <Box
//         sx={{
//           p: 1.3,
//           borderRadius: 3,
//           background: theme.palette.background.paper,
//           boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
//           border: `1px solid ${theme.palette.divider}`,
//         }}
//       >
//         <Box
//           sx={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             mb: 1,
//             px: 1,
//           }}
//         >
//           {/* Workflow Name */}
//           <Box sx={{ minWidth: 250 }}>
//             <CustomDropdown
//               label={t("employeeCreation.Workflowname")}
//               name="workflow_name"
//               value={selectedWorkflow}
//               onChange={(e: any) => {
//   const value = e.target.value;
//   setSelectedWorkflow(value);
//   hasPrePopulated.current = false;

//   if (onWorkflowSelect) {
//     onWorkflowSelect(value || null); // ✅ notify parent
//   }
// }}
//               // onChange={(e: any) => {
//               //   const value = e.target.value;
//               //   setSelectedWorkflow(value);
//               //   // ✅ Allow manual change even after pre-populate
//               //   hasPrePopulated.current = false;

//               //   const selectedObj = workflowNameOptions.find(
//               //     (wf) => wf.value === value
//               //   );
//               //   if (selectedObj) {
//               //     console.log("Selected Workflow:", selectedObj);
//               //   }
//               // }}
//               options={workflowNameOptions}
//               fullWidth
//               inputPadding="4px"
//               disabled={workflowNamesLoading}
//             />
//           </Box>

//           {/* Route through finance checkbox */}
//           <FormControlLabel
//             sx={{
//               ml: 2,
//               mr: 1,
//               "& .MuiFormControlLabel-label": {
//                 fontSize: "13px",
//                 fontWeight: 500,
//               },
//             }}
//             control={
//               <Checkbox
//                 checked={
//                   workflowNameOptions.find((wf) => wf.value === selectedWorkflow)
//                     ?.routeThroughFinance === "Y"
//                 }
//                 color="primary"
//                 size="small"
//               />
//             }
//             label={
//               t("WorkflowCreation.RouteThroughFinance") || "Route through finance"
//             }
//           />
//         </Box>

//         <Grid container sx={{ ...headerStyle, borderRadius: "4px 4px 0 0" }}>
//           <Grid item xs={1}>
//             {t("employeeCreation.Level")}
//           </Grid>
//           <Grid item xs={2}>
//             {t("employeeCreation.Role")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.Employee")}
//           </Grid>
//           <Grid item xs={2}>
//             {t("employeeCreation.EscalationRole")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.EscalationEmployee")}
//           </Grid>
//           <Grid item xs={2.3}>
//             {t("employeeCreation.EffectiveFrom")}
//           </Grid>
//         </Grid>

//         <Divider sx={{ mb: 0.5 }} />

//         {selectedWorkflowObj?.steps
//           ?.slice()
//           .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
//           .map((step: any, index: number) => {
//             const level = step.step_sequence;
//             const roleName = step.step_name.replace("Approval by ", "");

//             const escalationRoleName =
//               designations?.find(
//                 (r: any) => Number(r.value) === Number(step.backup_workflow_role_id)
//               )?.label || "-";

//             const rowData = workflowData[index] || {};
//             const actualIndex = index;

//             const employeeOptions = getEmployeeOptionsForLevel(step.workflow_role_id);
//             const escalationEmployeeOptions = step.backup_workflow_role_id
//               ? getEmployeeOptionsForLevel(step.backup_workflow_role_id)
//               : [];

//             const today = new Date();
//             const currentYear = today.getFullYear();
//             const currentMonth = today.getMonth() + 1;
//             const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
//             const defaultValidFrom = new Date(fyStartYear, 3, 1);

//             if (!rowData?.from) {
//               const formatted = defaultValidFrom.toISOString().split("T")[0];
//               handleDateChange(actualIndex, "from", formatted);
//               if (onDefaultValidFromUsed) {
//                 onDefaultValidFromUsed(actualIndex);
//               }
//             }

//             return (
//               <Box key={`step-${level}`}>
//                 <Grid
//                   container
//                   alignItems="center"
//                   sx={{
//                     backgroundColor:
//                       index % 2 === 0
//                         ? theme.palette.background.default
//                         : theme.palette.action.hover,
//                     borderBottom: `1px solid ${theme.palette.divider}`,
//                     py: 1,
//                   }}
//                 >
//                   {/* Level */}
//                   <Grid item xs={1}>
//                     <Typography sx={{ ...cellText, pl: 2 }}>{level}</Typography>
//                   </Grid>

//                   {/* Role */}
//                   <Grid item xs={2}>
//                     <Typography sx={cellText}>{roleName}</Typography>
//                   </Grid>

//                   {/* Employee */}
//                   <Grid item xs={2.3}>
//                     <Box sx={{ width: "85%" }}>
//                       <CustomDropdown
//                         label=""
//                         name={`employee-${level}`}
//                         value={rowData?.employee || ""}
//                         onChange={(e: any) =>
//                           handleEmployeeChange(actualIndex, e.target.value, "main")
//                         }
//                         options={employeeOptions}
//                         fullWidth
//                         inputPadding="3px"
//                       />
//                     </Box>
//                   </Grid>

//                   {/* Escalation Role */}
//                   <Grid item xs={2}>
//                     <Typography sx={cellText}>{escalationRoleName}</Typography>
//                   </Grid>

//                   {/* Escalation Employee */}
//                   <Grid item xs={2.3}>
//                     <Box sx={{ width: "85%" }}>
//                       <CustomDropdown
//                         label=""
//                         name={`escalation-employee-${level}`}
//                         value={rowData?.backupEmployee || ""}
//                         onChange={(e: any) =>
//                           handleEmployeeChange(actualIndex, e.target.value, "backup")
//                         }
//                         options={escalationEmployeeOptions}
//                         fullWidth
//                         inputPadding="3px"
//                         disabled={!step.backup_workflow_role_id}
//                       />
//                     </Box>
//                   </Grid>

//                   {/* Effective From */}
//                   <Grid item xs={2}>
//                     <CustomDatePicker
//                       label=""
//                       value={rowData?.from ? new Date(rowData.from) : defaultValidFrom}
//                       onChange={(newValue: any) => {
//                         if (newValue) {
//                           const formatted = newValue.toISOString().split("T")[0];
//                           handleDateChange(actualIndex, "from", formatted);
//                           if (onUserChangedDate) {
//                             onUserChangedDate();
//                           }
//                         }
//                       }}
//                       inputPadding="3px"
//                       format="dd-MM-yyyy"
//                     />
//                   </Grid>
//                 </Grid>
//               </Box>
//             );
//           })}
//       </Box>
//     </Grid>
//   );
// };

// export default WorkflowManager;

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Grid, Box, Typography, Divider } from "@mui/material";
import CustomDropdown from "../../../../components/InputFields/SelectDropDownField";
import CustomDatePicker from "../../../../components/InputFields/InputDateField";
import HistoryAccordion from "./HistoryAccordion";
import { WorkflowRow } from "../../../../intefaces/EmployeeCreationInterface";
import { useTheme } from "@mui/material/styles";
import { theme } from "../../../../theme";
import { useTranslation } from "react-i18next";
import { Checkbox, FormControlLabel } from "@mui/material";
import { DisplayEmployeeData } from "../useEmployeeColumns";
import { GetAllWorkflowPackages } from "../../../../server/api/getAllWorkflowPackages";
import { GetAllWorkflow } from "../../../../server/api/getAllWorkflow";
import { GetAllWorkflowroles } from "../../../../server/api/getAllWorkFlowroles";
import { PostDesignationForEmployee } from "../../../../server/api/postDesignationIds";
import dayjs from "dayjs";

export interface WorkflowStepData {
  employee_workflow_role_id: number;
  step_sequence: number;
  workflow_role_id: number;
  employee_id: number;
  backup_workflow_role_id?: number;
  backup_employee_id?: number;
  effected_from: string;
  effected_to?: string;
}

export interface InitialData {
  employee_name: string;
  employee_code: string;
  employee_id?: any;
  email_id: string;
  password: string;
  city_id: string | number;
  grade_id: string | number;
  designation_id: string | number;
  department_id: string | number;
  workflow_id?: string | number | undefined;
  role_ids: (string | number)[];
  workflow_steps?: WorkflowStepData[]; // ✅ existing employee workflow data
}

interface WorkflowManagerProps {
  workflowData: WorkflowRow[];
  setWorkflowData: React.Dispatch<React.SetStateAction<WorkflowRow[]>>;
  employeeOptions: any[];
  employees: DisplayEmployeeData[];
  initialData: InitialData;
  handleEmployeeChange: (
    index: number,
    value: string | number,
    type?: "main" | "backup",
  ) => void;
  handleDateChange: (
    index: number,
    field: "from" | "to",
    value: string,
  ) => void;
  onWorkflowSelect?: (workflowId: string | number) => void;
  editIndex: any;
  onDefaultValidFromUsed?: (index: number) => void;
  onUserChangedDate?: any;
}

const headerStyle = {
  fontWeight: 600,
  backgroundColor: theme.palette.secondary.light,
  py: 0.8,
  px: 1.5,
  fontSize: "0.8rem",
  color: theme.palette.getContrastText(theme.palette.secondary.light),
};

const cellText = {
  fontSize: "0.8rem",
  color: "#333",
};

export interface Option {
  label: string;
  value: string;
}

const WorkflowManager: React.FC<WorkflowManagerProps> = ({
  workflowData,
  setWorkflowData,
  employeeOptions,
  initialData,
  handleEmployeeChange,
  handleDateChange,
  editIndex,
  employees,
  onDefaultValidFromUsed,
  onUserChangedDate,
  onWorkflowSelect,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const [expandedAccordions, setExpandedAccordions] = useState<
    Record<string, boolean>
  >({});
  const initialFromDatesRef = useRef<Record<number, Date>>({});
  const hasPrePopulated = useRef(false);

  const [selectedWorkflow, setSelectedWorkflow] = useState<string | number>("");
  const [allWorkflows, setAllWorkflows] = useState<any[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [designationEmployees, setDesignationEmployees] = useState<any[]>([]);
  const [workflowNameOptions, setWorkflowNameOptions] = useState<
    { value: string | number; label: string; routeThroughFinance?: string }[]
  >([]);
  const [workflowNamesLoading, setWorkflowNamesLoading] = useState(false);

  // ── Sync initialFromDatesRef ─────────────────────────────────────────────
  useEffect(() => {
    const dates: Record<number, Date> = {};
    workflowData.forEach((row, index) => {
      dates[index] = row.from ? new Date(row.from) : new Date();
    });
    initialFromDatesRef.current = dates;
  }, [workflowData]);

  // ── Fetch workflow packages (dropdown) on mount ──────────────────────────
  useEffect(() => {
    const fetchWorkflowNames = async () => {
      setWorkflowNamesLoading(true);
      try {
        const response = await GetAllWorkflowPackages();
        if (response?.data?.success) {
          const options = response.data.data
            .filter((item: any) => item.is_active === "Y")
            .map((item: any) => ({
              value: item.workflow_id,
              label: item.workflow_description,
              routeThroughFinance: item.route_through_finance,
            }));
          setWorkflowNameOptions(options);
        }
      } catch (error) {
        console.error("Failed to fetch workflow names:", error);
      } finally {
        setWorkflowNamesLoading(false);
      }
    };
    fetchWorkflowNames();
  }, []);

  // ── Fetch all workflows + designations on mount ──────────────────────────
  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        const response = await GetAllWorkflow();
        if (response?.data?.success) {
          setAllWorkflows(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch workflows:", error);
      }
    };

    const fetchDesignations = async () => {
      try {
        const response = await GetAllWorkflowroles();
        if (response?.data?.success) {
          const mapped: Option[] = response.data.data.map((role: any) => ({
            label: role.designation_description,
            value: role.designation_id.toString(),
          }));
          setDesignations(mapped);
        }
      } catch (error) {
        console.error("Failed to fetch designations:", error);
      }
    };

    fetchWorkflows();
    fetchDesignations();
  }, []);

  // ── Reset on dialog close ────────────────────────────────────────────────
  useEffect(() => {
    if (editIndex === null) {
      hasPrePopulated.current = false;
      setSelectedWorkflow("");
      setDesignationEmployees([]);
    }
  }, [editIndex]);

  // ── Pre-populate workflow dropdown on EDIT ───────────────────────────────
  useEffect(() => {
    if (
      editIndex !== null &&
      !hasPrePopulated.current &&
      allWorkflows.length > 0 &&
      initialData?.workflow_id
    ) {
      const workflowId = Number(initialData.workflow_id);
      const matchedWorkflow = allWorkflows.find(
        (wf) => wf.workflow_id === workflowId,
      );
      if (matchedWorkflow) {
        hasPrePopulated.current = true;
        setSelectedWorkflow(matchedWorkflow.workflow_id);
      }
    }
  }, [editIndex, allWorkflows, initialData?.workflow_id]);

  // const selectedWorkflowObj = allWorkflows.find(
  //   (wf) => wf.workflow_id === selectedWorkflow,
  // );
// ✅ Fix — stable reference, only changes when selectedWorkflow or allWorkflows changes
const selectedWorkflowObj = useMemo(
  () => allWorkflows.find((wf) => wf.workflow_id === selectedWorkflow),
  [allWorkflows, selectedWorkflow]
);
  // ── Map selectedWorkflowObj steps → workflowData with full history ───────
  // Uses flatMap so same step_sequence with multiple assignments
  // produces multiple WorkflowRows → HistoryAccordion gets group.slice(1)
  useEffect(() => {
    if (!selectedWorkflowObj) return;

    const isEditMode = editIndex !== null;
    const existingSteps: WorkflowStepData[] = initialData?.workflow_steps || [];

    const mappedWorkflowData: WorkflowRow[] = selectedWorkflowObj.steps
      .slice()
      .sort((a: any, b: any) => a.step_sequence - b.step_sequence)
      .flatMap((step: any) => {
        const matchingSteps = isEditMode
          ? existingSteps.filter(
              (ws) => ws.step_sequence === step.step_sequence,
            )
          : [];

        if (matchingSteps.length > 0) {
          // Sort latest first → group[0] = current row, rest = history
          // const sorted = [...matchingSteps].sort((a, b) => {
          //   const dateA = a.effected_from
          //     ? new Date(a.effected_from).getTime()
          //     : 0;
          //   const dateB = b.effected_from
          //     ? new Date(b.effected_from).getTime()
          //     : 0;
          //   return dateB - dateA;
          // });
const sorted = [...matchingSteps].sort((a, b) => {
  // ✅ null effected_to = currently active = always first
  const aActive = !a.effected_to || a.effected_to === "";
  const bActive = !b.effected_to || b.effected_to === "";
  if (aActive && !bActive) return -1;
  if (!aActive && bActive) return 1;
  // both closed → sort by effected_from desc
  const dateA = a.effected_from ? new Date(a.effected_from).getTime() : 0;
  const dateB = b.effected_from ? new Date(b.effected_from).getTime() : 0;
  if (dateB !== dateA) return dateB - dateA;
  return b.employee_workflow_role_id - a.employee_workflow_role_id;
});
          return sorted.map((ws,i) => ({
            label: step.step_sequence.toString(),
            role: step.step_name.replace("Approval by ", ""),
            workflow_name: selectedWorkflowObj.workflow_name,
            workflow_role_id: step.workflow_role_id,
            backup_workflow_role_id:
              step.backup_workflow_role_id?.toString() || "",
            employee_workflow_role_id:
              ws.employee_workflow_role_id ?? undefined,
            employee: ws.employee_id ?? "",
            backupEmployee: ws.backup_employee_id ?? "",
            from: ws.effected_from ?? "",
            to: ws.effected_to ?? "",
            isHistoryRow: i > 0, // ✅ critical
          }));
        }

        // No assignment yet → empty placeholder row
        return [
          {
            label: step.step_sequence.toString(),
            role: step.step_name.replace("Approval by ", ""),
            workflow_name: selectedWorkflowObj.workflow_name,
            workflow_role_id: step.workflow_role_id,
            backup_workflow_role_id:
              step.backup_workflow_role_id?.toString() || "",
            employee_workflow_role_id: undefined,
            employee: "",
            backupEmployee: "",
            from: "",
            to: "",
            isHistoryRow: false, // ✅
          },
        ];
      });

    setWorkflowData(mappedWorkflowData);
  }, [selectedWorkflowObj]); // ✅ do NOT add initialData — causes infinite loop

  // ── Fetch employees by designation IDs when workflow selected ────────────
  useEffect(() => {
    if (!selectedWorkflowObj) return;

    const designationIds = [
      ...new Set(
        selectedWorkflowObj.steps
          .flatMap((step: any) => [
            step.workflow_role_id,
            step.backup_workflow_role_id,
          ])
          .filter(Boolean),
      ),
    ];

    const fetchEmployees = async () => {
      try {
        const response = await PostDesignationForEmployee({ designationIds });
        if (response?.data?.success) {
          setDesignationEmployees(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch employees:", error);
      }
    };

    fetchEmployees();
  }, [selectedWorkflowObj]);

  // ── Group workflowData by label for HistoryAccordion ────────────────────
  // workflowData has multiple rows per label when history exists
  // group[0] = latest (shown in main row)
  // group.slice(1) = older records (shown in HistoryAccordion)
  const groupedByLabel = workflowData.reduce(
    (acc: any, row: WorkflowRow, originalIndex: number) => {
      if (!acc[row.label]) acc[row.label] = [];
      acc[row.label].push({ ...row, originalIndex });
      return acc;
    },
    {},
  );

  // const sortedData = Object.keys(groupedByLabel).map((label) => {
  //   const group = groupedByLabel[label];
  //   // Already sorted latest-first from the useEffect above
  //   // but sort again here as safety net
  //   group.sort(
  //     (a: any, b: any) =>
  //       new Date(b.from).getTime() - new Date(a.from).getTime(),
  //   );
  //   return {
  //     label,
  //     latest: group[0],
  //     history: group.slice(1),
  //   };
  // });
const sortedData = Object.keys(groupedByLabel).map((label) => {
  const group = groupedByLabel[label];

  group.sort((a: any, b: any) => {
    // ✅ isHistoryRow: false ALWAYS comes first
    if (!a.isHistoryRow && b.isHistoryRow) return -1;
    if (a.isHistoryRow && !b.isHistoryRow) return 1;
    // among history rows sort by date desc
    return new Date(b.from).getTime() - new Date(a.from).getTime();
  });

  return {
    label,
    latest: group[0],
    history: group.slice(1),
  };
});
  // ── Employee options helper ──────────────────────────────────────────────
  const getEmployeeOptionsForLevel = (designationId: number) => {
    const roleData = designationEmployees?.find(
      (item: any) => Number(item.designation_id) === Number(designationId),
    );
    if (!roleData) return [];
    return (
      roleData.employees
        ?.filter((emp: any) => emp.employee_id !== initialData.employee_id)
        ?.map((emp: any) => ({
          value: emp.employee_id,
          label: emp.name,
        })) || []
    );
  };

  const toggleAccordion = (label: string) => {
    setExpandedAccordions((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  // ── Trigger onDefaultValidFromUsed for empty dates ───────────────────────
  useEffect(() => {
    sortedData.forEach((group) => {
      const latest = group.latest;
      if (!latest.from && onDefaultValidFromUsed) {
        onDefaultValidFromUsed(latest.originalIndex);
      }
    });
  }, [workflowData]);
// In WorkflowManager.tsx — add this useEffect
useEffect(() => {
    if (!selectedWorkflowObj) return;

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
    const defaultValidFrom = new Date(fyStartYear, 3, 1);
    const formatted = defaultValidFrom.toISOString().split("T")[0];

    setWorkflowData((prev) =>
        prev.map((row) =>
            !row.from ? { ...row, from: formatted } : row  // ✅ only set if empty
        )
    );
}, [selectedWorkflowObj]);
useEffect(() => {
  if (editIndex === null || editIndex === undefined || editIndex === -1){
    hasPrePopulated.current = false;
    setSelectedWorkflow("");
    setDesignationEmployees([]);
    setWorkflowData([]); // ✅ clear previous employee's workflow data
  }
}, [editIndex]);

  return (
    <Grid item xs={12}>
      <Box
        sx={{
          p: 1.3,
          borderRadius: 3,
          background: theme.palette.background.paper,
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        {/* ── Header: Workflow dropdown + Finance checkbox ─────────────── */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1,
            px: 1,
          }}
        >
          <Box sx={{ minWidth: 250 }}>
            <CustomDropdown
              label={t("employeeCreation.Workflowname")}
              name="workflow_name"
              value={selectedWorkflow}
              onChange={(e: any) => {
                const value = e.target.value;
                setSelectedWorkflow(value);
                hasPrePopulated.current = false;
                if (onWorkflowSelect) {
                  onWorkflowSelect(value || null);
                }
              }}
              options={workflowNameOptions}
              fullWidth
              inputPadding="4px"
              disabled={workflowNamesLoading}
            />
          </Box>

          <FormControlLabel
            sx={{
              ml: 2,
              mr: 1,
              "& .MuiFormControlLabel-label": {
                fontSize: "13px",
                fontWeight: 500,
              },
            }}
            control={
              <Checkbox
                checked={
                  workflowNameOptions.find(
                    (wf: {
                      value: string | number;
                      label: string;
                      routeThroughFinance?: string;
                    }) => wf.value === selectedWorkflow,
                  )?.routeThroughFinance === "Y"
                }
                color="primary"
                size="small"
              />
            }
            label={
              t("WorkflowCreation.RouteThroughFinance") ||
              "Route through finance"
            }
          />
        </Box>

        {/* ── Table Header ─────────────────────────────────────────────── */}
        <Grid container sx={{ ...headerStyle, borderRadius: "4px 4px 0 0" }}>
          <Grid item xs={1}>
            {t("employeeCreation.Level")}
          </Grid>
          <Grid item xs={2}>
            {t("employeeCreation.Role")}
          </Grid>
          <Grid item xs={2.3}>
            {t("employeeCreation.Employee")}
          </Grid>
          <Grid item xs={2}>
            {t("employeeCreation.EscalationRole")}
          </Grid>
          <Grid item xs={2.3}>
            {t("employeeCreation.EscalationEmployee")}
          </Grid>
          <Grid item xs={2.3}>
            {t("employeeCreation.EffectiveFrom")}
          </Grid>
        </Grid>

        <Divider sx={{ mb: 0.5 }} />

        {/* ── Rows rendered from sortedData (supports HistoryAccordion) ── */}
        {sortedData.map((group, groupIndex) => {
          const { label, latest, history } = group;
          console.log("group11111111111", group);
          const today = new Date();
          const currentYear = today.getFullYear();
          const currentMonth = today.getMonth() + 1;
          const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
          const defaultValidFrom = new Date(fyStartYear, 3, 1);
          const actualIndex = latest.originalIndex;

          // Match step definition for escalation role name
          const matchedStep = selectedWorkflowObj?.steps?.find(
            (s: any) => s.step_sequence.toString() === latest.label,
          );

          const escalationRoleName = matchedStep?.backup_workflow_role_id
            ? designations?.find(
                (r: any) =>
                  Number(r.value) ===
                  Number(matchedStep.backup_workflow_role_id),
              )?.label || "-"
            : "-";

          const mainEmployeeOptions = getEmployeeOptionsForLevel(
            latest.workflow_role_id,
          );
          const escalationEmployeeOptions = matchedStep?.backup_workflow_role_id
            ? getEmployeeOptionsForLevel(matchedStep.backup_workflow_role_id)
            : [];

          // if (!latest.from) {
          //   const formatted = defaultValidFrom.toISOString().split("T")[0];
          //   handleDateChange(actualIndex, "from", formatted);
          //   if (onDefaultValidFromUsed) onDefaultValidFromUsed(actualIndex);
          // }
console.log("mainEmployeeOptions for label 2:", mainEmployeeOptions);
console.log("latest.employee:", latest.employee);
console.log("designationEmployees:", designationEmployees);
          return (
            <Box key={`group-${label}`}>
              <Grid
                container
                alignItems="center"
                sx={{
                  backgroundColor:
                    groupIndex % 2 === 0
                      ? theme.palette.background.default
                      : theme.palette.action.hover,
                  transition: "background-color 0.2s",
                  "&:hover": { backgroundColor: theme.palette.action.selected },
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  py: 1,
                }}
              >
                {/* Level */}
                <Grid item xs={1}>
                  <Typography sx={{ ...cellText, pl: 2 }}>
                    {latest.label}
                  </Typography>
                </Grid>

                {/* Role */}
                <Grid item xs={2}>
                  <Typography sx={cellText}>{latest.role}</Typography>
                </Grid>

                {/* Employee */}
                <Grid item xs={2.3}>
                  <Box sx={{ position: "relative", width: "85%" }}>
                    <CustomDropdown
                      label=""
                      name={`employee-${label}`}
                      value={latest.employee || ""}
//                       onChange={(e: any) => {
//   const value = e.target.value;
//   setWorkflowData((prev) =>
//     prev.map((row) => {
//       const idMatch =
//         latest.employee_workflow_role_id !== undefined
//           ? (row as any).employee_workflow_role_id === latest.employee_workflow_role_id
//           : row.label === latest.label && !(row as any).isHistoryRow;

//       return idMatch && !(row as any).isHistoryRow
//         ? { ...row, employee: value, from: dayjs().format("YYYY-MM-DD") }
//         : row;
//     })
//   );
//   if (onUserChangedDate) onUserChangedDate();
// }}
onChange={(e: any) => {
  const value = e.target.value;
  console.log("onChange fired, value:", value);
  console.log("latest.employee_workflow_role_id:", latest.employee_workflow_role_id);
  console.log("latest.label:", latest.label);
  
  setWorkflowData((prev) => {
    console.log("prev workflowData:", prev.map(r => ({
      label: r.label,
      employee: r.employee,
      ewrid: (r as any).employee_workflow_role_id,
      isHistoryRow: (r as any).isHistoryRow
    })));
    
    return prev.map((row) => {
      const idMatch =
        latest.employee_workflow_role_id !== undefined
          ? (row as any).employee_workflow_role_id === latest.employee_workflow_role_id
          : row.label === latest.label && !(row as any).isHistoryRow;

      console.log("row ewrid:", (row as any).employee_workflow_role_id, "idMatch:", idMatch);

      return idMatch && !(row as any).isHistoryRow
        ? { ...row, employee: value, from: dayjs().format("YYYY-MM-DD") }
        : row;
    });
  });
}}
                      options={mainEmployeeOptions}
                      fullWidth
                      inputPadding="3px"
                    />
                    {/* <CustomDropdown
                      label=""
                      name={`employee-${label}`}
                      value={latest.employee || ""}
                      onChange={(e: any) => {
                        handleEmployeeChange(
                          actualIndex,
                          e.target.value,
                          "main",
                        );

                        // Auto-set effected_from to today when employee changes
                        const today = dayjs().format("YYYY-MM-DD");
                        handleDateChange(actualIndex, "from", today);
                      }}
                      // onChange={(e: any) =>
                      //   handleEmployeeChange(actualIndex, e.target.value, "main")
                      // }
                      options={mainEmployeeOptions}
                      fullWidth
                      inputPadding="3px"
                    /> */}
                    {`${initialData.employee_name}-${initialData.employee_code}` ===
                      latest.employee && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: -5,
                          right: -5,
                          backgroundColor: "#4caf50",
                          color: "white",
                          borderRadius: "50%",
                          width: 14,
                          height: 14,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "9px",
                          fontWeight: "bold",
                        }}
                      >
                        ✓
                      </Box>
                    )}
                  </Box>
                </Grid>

                {/* Escalation Role */}
                <Grid item xs={2}>
                  <Typography sx={cellText}>{escalationRoleName}</Typography>
                </Grid>

                {/* Escalation Employee */}
                <Grid item xs={2.3}>
                  <Box sx={{ width: "85%" }}>
                    <CustomDropdown
                      label=""
                      name={`escalation-employee-${label}`}
                      value={latest.backupEmployee || ""}
                     
onChange={(e: any) => {
  const value = e.target.value;
  setWorkflowData((prev) =>
    prev.map((row) => {
      const idMatch =
        latest.employee_workflow_role_id !== undefined
          ? (row as any).employee_workflow_role_id === latest.employee_workflow_role_id
          : row.label === latest.label && !(row as any).isHistoryRow;

      return idMatch && !(row as any).isHistoryRow
        ? { ...row, backupEmployee: value }  // ✅ NO date change
        : row;
    })
  );
  if (onUserChangedDate) onUserChangedDate();
}}
                      options={escalationEmployeeOptions}
                      fullWidth
                      inputPadding="3px"
                      disabled={!matchedStep?.backup_workflow_role_id}
                    />
                    {/* <CustomDropdown
                      label=""
                      name={`escalation-employee-${label}`}
                      value={latest.backupEmployee || ""}
                      onChange={(e: any) =>
                        handleEmployeeChange(
                          actualIndex,
                          e.target.value,
                          "backup",
                        )
                      }
                      options={escalationEmployeeOptions}
                      fullWidth
                      inputPadding="3px"
                      disabled={!matchedStep?.backup_workflow_role_id}
                    /> */}
                  </Box>
                </Grid>

                {/* Effective From */}
                <Grid item xs={2.3}>
                  <CustomDatePicker
                    label=""
                    value={
                      latest.from ? new Date(latest.from) : defaultValidFrom
                    }
                    onChange={(newValue: any) => {
  if (newValue) {
    const formatted = newValue.toISOString().split("T")[0];
    setWorkflowData((prev) =>
      prev.map((row) => {
        const idMatch =
          latest.employee_workflow_role_id !== undefined
            ? (row as any).employee_workflow_role_id === latest.employee_workflow_role_id
            : row.label === latest.label && !(row as any).isHistoryRow;

        return idMatch && !(row as any).isHistoryRow
          ? { ...row, from: formatted }
          : row;
      })
    );
    if (onUserChangedDate) onUserChangedDate();
  }
}}
                    inputPadding="3px"
                    format="dd-MM-yyyy"
                  />
                  {/* <CustomDatePicker
                    label=""
                    value={
                      latest.from ? new Date(latest.from) : defaultValidFrom
                    }
                    onChange={(newValue: any) => {
                      if (newValue) {
                        const formatted = newValue.toISOString().split("T")[0];
                        handleDateChange(actualIndex, "from", formatted);
                        if (onUserChangedDate) onUserChangedDate();
                      }
                    }}
                    inputPadding="3px"
                    format="dd-MM-yyyy"
                  /> */}
                </Grid>
              </Grid>

              {/* ── HistoryAccordion ─────────────────────────────────────── */}
              {/* Renders when same label has multiple WorkflowRows          */}
              {history.length > 0 && (
                <Box
                  sx={{
                    transition: "padding-bottom 0.3s ease",
                    pb: expandedAccordions[label] ? 1.5 : 0,
                  }}
                >
                  <HistoryAccordion
                    label={label}
                    history={history}
                    expanded={expandedAccordions[label] || false}
                    toggleAccordion={toggleAccordion}
                    groupIndex={groupIndex}
                    totalGroups={sortedData.length}
                    employeeOptions={designationEmployees}
                  />
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Grid>
  );
};

export default WorkflowManager;
