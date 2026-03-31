import React from "react";
import FormActions from "../../../../components/FormActions";

interface EmployeeFormActionsProps {
  isFormValid: boolean;
  isDirty: boolean;
  onSave: () => void;
  onCancel: () => void;
  editIndex: any;
  t: (key: string) => string;
}

const EmployeeFormActions: React.FC<EmployeeFormActionsProps> = ({
  isFormValid,
  isDirty,
  onSave,
  onCancel,
  editIndex,
  t,
}) => {
  const saveButtonLabel =
    editIndex !== null
      ? t("employeeCreation.UpdateEmployee")
      : t("employeeCreation.SaveEmployee");

  return (
    <FormActions
      isFormValid={isFormValid && isDirty}
      onSave={onSave}
      onCancel={onCancel}
      editIndex={editIndex}
      saveButtonLabel={saveButtonLabel}
      hasDefaultDate={true}
      hasUserChangedDate={isDirty}
    />
  );
};

export default EmployeeFormActions;