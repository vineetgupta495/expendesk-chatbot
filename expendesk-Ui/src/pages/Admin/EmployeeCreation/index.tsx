import React, { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import EmployeeForm from "./Employee_section/EmployeeForm";
import EmployeeListCard from "./Employee_section/EmployeeListCard";
import LoadingBackdrop from "../../../components/Loader/Loader";
import CustomAlert from "../../../components/Alert/CustomAlert";
import DeleteConfirmationDialogContent from "./DeleteConfirmationDialogContent";
import BulkUploadConfirmDialog from "./Bulkuploadconfirmdialog";
import { useEmployeeCreationHandler } from "./hooks/useEmployeeCreationHandler";
import { useTranslation } from "react-i18next";

const EmployeeCreation: React.FC = () => {
  const {
    loading,
    dialogOpen,
    deleteDialogOpen,
    editIndex,
    employees,
    currentEmployeeData,
    alert,
    cityOptions,
    gradeOptions,
    designationOptions,
    allDesignationOptions,
    departmentOptions,
    roleOption,
    showWorkflowManager,
    workflowData,
    designationEmployeeMap,
    closeAlert,
    openAddDialog,
    openEditDialog,
    closeDialog,
    openDeleteDialog,
    closeDeleteDialog,
    saveEmployeeData,
    bulkUploadEmployee,
    downloadEmployeeTemplate,
    deleteEmployee,
    handleFormDataChange,
    setShowWorkflowManager,
    setWorkflowData,
    loadEmployeeData,
    // ── NEW: SSE upload state ──────────────────────────────────────────────
    uploadRows,
    uploadSummary,
    isUploading,
  } = useEmployeeCreationHandler();

  const { t } = useTranslation();

  const [pendingFile,       setPendingFile]       = useState<File | null>(null);
  const [uploadConfirmOpen, setUploadConfirmOpen] = useState(false);

  useEffect(() => {
    loadEmployeeData();
  }, [loadEmployeeData]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleBulkUploadClick = () => {
    // Disable button while an upload is already in progress
    if (isUploading) return;
    fileInputRef.current?.click();
  };

  // File selected → open confirmation dialog, don't upload yet
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setUploadConfirmOpen(true);
    event.target.value = "";
  };

  // Confirmed → proceed with SSE upload
  const handleUploadConfirm = () => {
    setUploadConfirmOpen(false);
    if (!pendingFile) return;
    bulkUploadEmployee(pendingFile); // no await — SSE is non-blocking
    setPendingFile(null);
  };

  // Cancelled → discard
  const handleUploadCancel = () => {
    setUploadConfirmOpen(false);
    setPendingFile(null);
  };

  return (
    <Box p={0}>
      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={closeAlert}
      />

      <LoadingBackdrop open={loading} />

      <EmployeeListCard
        employees={employees}
        onEdit={openEditDialog}
        onAdd={openAddDialog}
        bulkUploadEmployee={handleBulkUploadClick}
        downloadEmployeeTemplate={downloadEmployeeTemplate}
        onDelete={openDeleteDialog}
        gradeOptions={gradeOptions}
        designationOptions={allDesignationOptions}
        departmentOptions={departmentOptions}
        roleOption={roleOption}
        cityOptions={cityOptions}
        // ── NEW: SSE progress props ──────────────────────────────────────
        uploadRows={uploadRows}
        uploadSummary={uploadSummary}
        isUploading={isUploading}
      />

      <CustomDialog
        open={dialogOpen}
        onClose={closeDialog}
        title={
          editIndex !== null
            ? t("employeeCreation.EditEmployee")
            : t("employeeCreation.AddNew")
        }
        fullWidth
        maxWidth="md"
        content={
          <EmployeeForm
            initialData={currentEmployeeData}
            editIndex={editIndex}
            onDataChange={handleFormDataChange}
            onSave={saveEmployeeData}
            onCancel={closeDialog}
            cityOptions={cityOptions}
            gradeOptions={gradeOptions}
            designationOptions={designationOptions}
            departmentOptions={departmentOptions}
            roleOption={roleOption}
            showWorkflowManager={showWorkflowManager}
            designationEmployeeMap={designationEmployeeMap}
            workflowData={workflowData}
            setShowWorkflowManager={setShowWorkflowManager}
            setWorkflowData={setWorkflowData}
            employees={employees}
          />
        }
      />

      <CustomDialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        fullWidth
        maxWidth="xs"
        content={
          <DeleteConfirmationDialogContent
            onCancel={closeDeleteDialog}
            onConfirm={deleteEmployee}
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
    </Box>
  );
};

export default EmployeeCreation;