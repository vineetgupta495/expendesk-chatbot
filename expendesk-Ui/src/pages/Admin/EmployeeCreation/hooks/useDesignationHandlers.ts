import { useCallback } from "react";
import { Option } from "../../../../intefaces/EmployeeCreationInterface";


export const useDesignationHandlers = (
    gradesMaster: any[],
    setDesignationOptions: (options: Option[]) => void
) => {
    const updateDesignationOptions = useCallback((gradeId: string | number) => {
        if (!gradeId) {
            setDesignationOptions([]);
            return;
        }

        if (!Array.isArray(gradesMaster) || gradesMaster.length === 0) {
            console.warn('Grades master data not loaded yet');
            setDesignationOptions([]);
            return;
        }

        try {
            const grade = gradesMaster.find((g) => g?.grade_id?.toString() === gradeId.toString());
            if (grade && Array.isArray(grade.designations)) {
                setDesignationOptions(
                    grade.designations
                        .map((d: any) => ({
                            label: d?.designation_name || 'Unknown',
                            value: d?.designation_id?.toString() || '',
                        }))
                        .filter((option: any) => option.value !== '')
                );
            } else {
                setDesignationOptions([]);
            }
        } catch (error) {
            console.error('Error updating designation options:', error);
            setDesignationOptions([]);
        }
    }, [gradesMaster, setDesignationOptions]);

    return { updateDesignationOptions };
};
