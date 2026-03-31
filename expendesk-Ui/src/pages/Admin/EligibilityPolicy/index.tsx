import React, { useRef, useState } from "react";
import ExpenseForm from "./ExpenseForm";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { ExpenseTypeCard } from "./ExpenseTypeCard";
import LoadingBackdrop from "../../../components/Loader/Loader";
import CustomAlert from "../../../components/Alert/CustomAlert";
import BulkUploadConfirmDialog from "../EmployeeCreation/Bulkuploadconfirmdialog";
import { useTranslation } from "react-i18next";
import { useEligibilityPolicy } from "./useEligibilityPolicy";

const EligibilityPolicy: React.FC = () => {
  const { t } = useTranslation();
  const {
    expenseTypes,
    dialogOpen,
    editIndex,
    loading,
    expenseTypeOptions,
    categoryOptions,
    valueOptions,
    gradeOptions,
    tierOptions,
    alert,
    currentExpenseData,
    handleAddExpenseType,
    bulkUploadEligibility,
    downloadEligibilityTemplate,
    handleEditExpenseType,
    handleCloseDialog,
    handleSaveExpense,
    handleFormDataChange,
    setAlert,
  } = useEligibilityPolicy();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploadConfirmOpen, setUploadConfirmOpen] = useState(false);

  const handleBulkUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Step 1: File selected → show confirmation dialog
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setUploadConfirmOpen(true);
    event.target.value = "";
  };

  // Step 2a: Confirmed → upload
  const handleUploadConfirm = async () => {
    setUploadConfirmOpen(false);
    if (!pendingFile) return;
    await bulkUploadEligibility(pendingFile);
    setPendingFile(null);
  };

  // Step 2b: Cancelled → discard
  const handleUploadCancel = () => {
    setUploadConfirmOpen(false);
    setPendingFile(null);
  };

  return (
    <div>
      <LoadingBackdrop open={loading} />
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />

      <ExpenseTypeCard
        expenseTypes={expenseTypes}
        onAdd={handleAddExpenseType}
        onEdit={handleEditExpenseType}
        bulkUploadEligibility={handleBulkUploadClick}
        downloadEligibilityTemplate={downloadEligibilityTemplate}
        expenseTypeOptions={expenseTypeOptions}
        gradeOptions={gradeOptions}
        tierOptions={tierOptions}
      />

      <CustomDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        title={editIndex !== null ? t("privacyPolicy.title") : t("privacyPolicy.title1")}
        fullWidth
        maxWidth="md"
        content={
          <ExpenseForm
            onDataChange={handleFormDataChange}
            onSave={handleSaveExpense}
            onCancel={handleCloseDialog}
            initialData={currentExpenseData}
            expenseTypeOptions={expenseTypeOptions}
            categoryOptions={categoryOptions}
            valueOptions={valueOptions}
            editIndex={editIndex}
          />
        }
      />

      <BulkUploadConfirmDialog
        open={uploadConfirmOpen}
        file={pendingFile}
        onConfirm={handleUploadConfirm}
        onCancel={handleUploadCancel}
        t={t}
      />

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".xlsx,.xls"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default EligibilityPolicy;