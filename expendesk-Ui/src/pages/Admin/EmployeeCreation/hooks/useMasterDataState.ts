import { useState } from "react";
import { Option, Role } from "../../../../intefaces/EmployeeCreationInterface";


export const useMasterDataState = () => {
    const [cityOptions, setCityOptions] = useState<Option[]>([]);
    const [gradesMaster, setGradesMaster] = useState<any[]>([]);
    const [gradeOptions, setGradeOptions] = useState<Option[]>([]);
    const [designationOptions, setDesignationOptions] = useState<Option[]>([]);
    const [departmentOptions, setDepartmentOptions] = useState<Option[]>([]);
    const [roleMaster, setRoleMaster] = useState<Role[]>([]);
    const [roleOption, setRoleOption] = useState<Option[]>([]);

    return {
        cityOptions,
        setCityOptions,
        gradesMaster,
        setGradesMaster,
        gradeOptions,
        setGradeOptions,
        designationOptions,
        setDesignationOptions,
        departmentOptions,
        setDepartmentOptions,
        roleMaster,
        setRoleMaster,
        roleOption,
        setRoleOption,
    };
};
