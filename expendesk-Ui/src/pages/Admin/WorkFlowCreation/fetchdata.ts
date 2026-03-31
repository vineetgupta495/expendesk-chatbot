import { GetAllWorkflowroles } from "../../../server/api/getAllWorkFlowroles";
import { GetGradeDesignation } from "../../../server/api/getGradeDesignation";

export interface Option {
  label: string;
  value: string;
}

export interface Designation {
  grade_id: number;
  grade_name: string;
  designation_id: number;
  designation_name: string;
  designation_description: string;
}

export const fetchWorkflowRolesAndGrades = async (): Promise<{
  roleOptions: Option[];
  gradeOptions: Option[];
  designation: any[]; 
}> => {
  try {

    const rolesResponse = await GetAllWorkflowroles();
    const rolesData = rolesResponse.data?.data || [];
    const roleOptions: Option[] = rolesData.map((role: any) => ({
      label: role.designation_description,
      value: role.designation_id.toString(),
    }));


    const gradesResponse = await GetGradeDesignation();
    const gradesData = gradesResponse.data || [];

    const gradeOptions: Option[] = gradesData.map((g: any) => ({
      label: g.grade_description,
      value: g.grade_id.toString(),
    }));


     const designation: Designation[] = gradesData.flatMap((g: any) =>
      (g.designations || []).map((d: any) => ({
        grade_id: g.grade_id,
        grade_name: g.grade_name,
        designation_id: d.designation_id,
        designation_name: d.designation_name,
        designation_description: d.designation_description,
      }))
    );

    return { roleOptions, gradeOptions, designation };
  } catch (error) {
    console.error("Error fetching workflow roles and grades:", error);
    return { roleOptions: [], gradeOptions: [], designation: [] };
  }
};
