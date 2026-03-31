import { GetAllCityForTenant } from "../../../server/api/getAllCityForTenant";
import { GetAllDepartments } from "../../../server/api/getAllDepartments";
import { GetAllEmployeeDetails } from "../../../server/api/getAllEmployeeDetails";
import { GetRoles } from "../../../server/api/getAllRoles";
import { GetGradeDesignation } from "../../../server/api/getGradeDesignation";


export const fetchEmployeeData = async () => {
  try {
    const employeeResponse = await GetAllEmployeeDetails();
    const employeesData = employeeResponse.data || [];
    console.log("Fetched employee data:", employeesData);
    return { employeesData };
  } catch (error) {
    console.error("Error fetching employee data:", error);
    throw error;
  }
};

export const fetchMasterData = async () => {
  try {
    const citiesResponse = await GetAllCityForTenant();
    const citiesData = citiesResponse.data || [];
    const cityOptions = citiesData.map((item: any) => ({
      label: item.city_name,
      value: item.city_id.toString(),
    }));

    const gradesResponse = await GetGradeDesignation();
    const gradesData = gradesResponse.data || [];
    const gradeOptions = gradesData.map((grade: any) => ({
      label: grade.grade_description,
      value: grade.grade_id.toString(),
    }));

    const departmentsResponse = await GetAllDepartments();
    const departmentsData = departmentsResponse.data || [];
    const departmentOptions = departmentsData.map((department: any) => ({
      label: department.department_name,
      value: department.department_id.toString(),
    }));

    const roleResponse = await GetRoles();
    const rolesData = roleResponse.data || [];
    const roleOptions = rolesData.map((role: any) => ({
      label: role.label,
      value: role.value.toString(),
    }));

    return {
      citiesData,
      cityOptions,
      gradesData,
      gradeOptions,
      departmentsData,
      departmentOptions,
      rolesData,
      roleOptions,
    };
  } catch (error) {
    console.error("Error fetching master data:", error);
    throw error;
  }
};