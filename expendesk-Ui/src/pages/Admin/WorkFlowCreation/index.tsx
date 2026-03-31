import React from "react";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import WorkflowForm from "./WorkflowForm";
import WorkflowListCard from "./WorkflowListCard";
import LoadingBackdrop from "../../../components/Loader/Loader";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { useWorkflowManager } from "./useWorkflowManager";
import DeleteConfirmationDialog from "./DeleteConfirmationDialog";
import { useTranslation } from "react-i18next";

const WorkflowCreation: React.FC = () => {
    const {
        workflows,
        dialogOpen,
        loading,
        roleOptions,
        // gradeOptions,
        currentWorkflowData,
        alert,
        editIndex,
        deleteDialogOpen,
        designation,
        handleAddWorkflow,
        handleEditWorkflow,
        handleDeleteWorkflow,
        handleCancelDelete,
        openDeleteDialog,
        handleCloseDialog,
        handleSaveWorkflow,
        handleFormDataChange,
        closeAlert,
    } = useWorkflowManager();
    const { t } = useTranslation();
    return (
        <div>
            <LoadingBackdrop open={loading} />
            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={closeAlert}
            />

            <WorkflowListCard
                workflows={workflows}
                onAdd={handleAddWorkflow}
                onEdit={handleEditWorkflow}
                onDelete={openDeleteDialog}
                // gradeOptions={gradeOptions}
                roleOptions={roleOptions}
            />

            <CustomDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                title={editIndex !== null ? t("WorkflowCreation.EditWorkflow") : t("WorkflowCreation.AddWorkflow")}
                fullWidth
                maxWidth="md"
                content={
                    <WorkflowForm
                        initialData={currentWorkflowData}
                        onDataChange={handleFormDataChange}
                        onSave={handleSaveWorkflow}
                        onCancel={handleCloseDialog}
                        // gradeOptions={gradeOptions}
                        roleOptions={roleOptions}
                        editIndex={editIndex}
                        designation={designation}
                    />
                }
            />
            <CustomDialog
                open={deleteDialogOpen}
                onClose={handleCancelDelete}
                fullWidth
                maxWidth="xs"
                content={
                    <DeleteConfirmationDialog
                        onCancel={handleCancelDelete}
                        onConfirm={handleDeleteWorkflow}
                    />
                }
            />
        </div>
    );
};

export default WorkflowCreation;