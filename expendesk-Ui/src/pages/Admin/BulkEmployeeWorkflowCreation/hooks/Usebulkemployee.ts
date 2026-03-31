import { useState } from 'react';
import { GridRowSelectionModel } from '@mui/x-data-grid';
import { fetchEmployeeData } from '../../EmployeeCreation/fetchMasterData';
import { DisplayEmployeeData } from '../EmployeeGridColumns';

interface UseBulkEmployeeReturn {
  employees: DisplayEmployeeData[];
  selectedEmployeeIds: GridRowSelectionModel;
  loadingEmployees: boolean;
  setSelectedEmployeeIds: React.Dispatch<React.SetStateAction<GridRowSelectionModel>>;
  loadEmployees: () => Promise<void>;
}

export const useBulkEmployee = (): UseBulkEmployeeReturn => {
  const [employees, setEmployees] = useState<DisplayEmployeeData[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });

  const loadEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const { employeesData } = await fetchEmployeeData();
      if (employeesData) {
        setEmployees(employeesData);

        // Pre-select and lock rows that already have workflow steps assigned
        const preSelectedIds = employeesData
          .filter(
            (emp: DisplayEmployeeData) =>
              emp.workflow_steps && emp.workflow_steps.length > 0
          )
          .map((emp: DisplayEmployeeData) => emp.employee_id);

        setSelectedEmployeeIds({
          type: 'include',
          ids: new Set(preSelectedIds),
        });
      }
    } catch (error) {
      console.error('Failed to fetch employees', error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  return {
    employees,
    selectedEmployeeIds,
    loadingEmployees,
    setSelectedEmployeeIds,
    loadEmployees,
  };
};