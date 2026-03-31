import React, { useState, useEffect } from 'react';
import CustomDropdown from '../../../../components/InputFields/SelectDropDownField';
import { authService } from '../../../../services/api';
import { GetSubordinateEmployees } from '../../../../server/api/getSubordinateEmployees';
import { PostApproverPending } from '../../../../server/api/postApproverPending';
import { SubordinateData } from '../../../../intefaces/SubordinateDataInterface';
import { PostDashboardApproverSummary } from '../../../../server/api/postDashboardApproverSummary';
import { ApproverSummaryInterface } from '../../../../intefaces/ApproverSummaryInterface';

interface SubOrdinateEmployeeOptions {
  label: string;
  value: number;
}

interface EmployeeDropdownProps {

  onSubordinateChange?: (subordinateId: number) => void;
}

const EmployeeDropdown: React.FC<EmployeeDropdownProps> = ({
  onSubordinateChange
 }) => {
  const [selectedSuboedinate, setSelectedSuboedinate] = useState<number>(0);
  const [subordinateOptions, setSubordinateOptions] = useState<SubOrdinateEmployeeOptions[]>([]);

  const fetchSubordinates = async () => {
    try {
      const employeeId = parseInt(authService.getEmployeeId() || "0", 10);
      const response = await GetSubordinateEmployees(employeeId);
      const rolesFromApi: SubOrdinateEmployeeOptions[] = response.data || [];
      setSubordinateOptions(rolesFromApi);
      if (rolesFromApi.length > 0) {
        setSelectedSuboedinate(rolesFromApi[0].value);
      }
    } catch (error) {
      console.error("Failed to fetch roles:", error);
    }
  };



  useEffect(()=>{
    fetchSubordinates();
  },[])

  useEffect(()=>{
    if (onSubordinateChange) {
      onSubordinateChange(selectedSuboedinate);
    }
  },[selectedSuboedinate])



  const handleSubordinateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    setSelectedSuboedinate(newValue);
  
    if (onSubordinateChange) {
      onSubordinateChange(newValue);
    }
  };
  


  return (
    <CustomDropdown
      label="Select Employee"
      name="employee"
      value={selectedSuboedinate}
      options={subordinateOptions}
      onChange={handleSubordinateChange}
      fullWidth
    />
  );
};

export default EmployeeDropdown;
