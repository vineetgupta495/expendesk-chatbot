
import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { GetAllEMployees } from "../../../server/api/getAllEmployees";
import { authService } from "../../../services/api";
import { GetDelegationDetails } from "../../../server/api/getAllDelegation";
import { PostDaligationSave } from "../../../server/api/postDaligationSave";
import { PostDaligationDelete } from "../../../server/api/postDeleteDelegation";

export interface DelegationEntry {
    delegationId?: number;
    fromDate: Dayjs | null;
    toDate: Dayjs | null;
    delegatedTo: number;
    isEditing?: boolean;
}

export interface EmployeeOption {
    label: string;
    value: number;
}

export const useDelegationHandler = () => {
    const [delegations, setDelegations] = useState<DelegationEntry[]>([]);
    const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([]);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [alert, setAlert] = useState({
        open: false,
        type: "success" as "success" | "error" | "warning",
        message: "",
    });

    const employee_id = parseInt(authService.getEmployeeId()?.toString() || "0", 10);

    const showAlert = (
        message: string,
        type: "success" | "error" | "warning" = "success"
    ) => {
        setAlert({ open: true, message, type });
    };

    const handleAlertClose = () => {
        setAlert((prev) => ({ ...prev, open: false }));
    };

    const fetchEmployees = async () => {
        try {
            const response = await GetAllEMployees();
            const data = response?.data || [];
            const options = data.map((emp: any) => ({
                label: emp.employee_name,
                value: emp.employee_id,
            }));
            setEmployeeOptions(options);
        } catch (error) {
            console.error("Error loading employees:", error);
            showAlert("Failed to load employees.", "error");
        }
    };

    const fetchDelegations = async () => {
        try {
            const response = await GetDelegationDetails(employee_id); // Replace with your actual API call
            const data = response?.data || [];

            if (data.length > 0) {
                const formatted = data.map((item: any) => ({
                    delegationId: item.approval_delegation_id,
                    fromDate: dayjs(item.from_date),
                    toDate: dayjs(item.to_date),
                    delegatedTo: item.delegated_to_id,
                    isEditing: false,
                }));
                setDelegations(formatted);
            } else {
                setDelegations([{ fromDate: null, toDate: null, delegatedTo: 0, isEditing: true }]);
            }
        } catch (error) {
            console.error("Error loading delegations:", error);
            showAlert("Failed to load delegations.", "error");
        }
    };

    useEffect(() => {
        fetchEmployees();
        fetchDelegations();
    }, []);

    const handleChange = <K extends keyof DelegationEntry>(
        index: number,
        field: K,
        value: DelegationEntry[K]
    ) => {
        const updated = [...delegations];
        const tempEntry = { ...updated[index], [field]: value };

        if (tempEntry.fromDate && tempEntry.toDate && tempEntry.toDate.isBefore(tempEntry.fromDate)) {
            showAlert("To Date cannot be earlier than From Date.", "warning");
            return;
        }

        updated[index][field] = value;
        setDelegations(updated);
    };

    const handleAdd = () => {
        const validToDates = delegations
            .filter(d => d.toDate) // only entries with a toDate
            .map(d => d.toDate!)
            .sort((a, b) => a.diff(b)); // sort ascending

        const latestToDate = validToDates[validToDates.length - 1];
        const nextFromDate = latestToDate ? latestToDate.add(1, "day") : dayjs().startOf("day");

        const newEntry: DelegationEntry = {
            fromDate: nextFromDate,
            toDate: null,
            delegatedTo: 0,
            isEditing: true,
        };

        setDelegations(prev => [...prev, newEntry]);
    };

    const handleDelete = (index: number) => {
        const entry = delegations[index];

        // If delegation is in editing mode, allow delete without date validation
        if (entry.isEditing) {
            setDeleteIndex(index);
            setOpenDeleteDialog(true);
            return;
        }

        // If delegation is in saved state (not editing), apply date validation
        const today = dayjs().startOf("day");

        if (
            entry.fromDate?.isAfter(today) &&
            entry.toDate?.isAfter(today)
        ) {
            setDeleteIndex(index);
            setOpenDeleteDialog(true);
        } else {
            showAlert("You can only delete future delegations.", "warning");
        }
    };

    const handleConfirmDelete = async (reason: string) => {
        if (deleteIndex !== null) {
            const delegationToDelete = delegations[deleteIndex];
            try {
                if (delegationToDelete.delegationId) {
                    const payload = {
                        approval_delegation_id: delegationToDelete.delegationId,
                        reason: reason,
                        from_date: delegationToDelete.fromDate?.format("YYYY-MM-DD"),
                        to_date: delegationToDelete.toDate?.format("YYYY-MM-DD"),
                        delegated_to_id: delegationToDelete.delegatedTo,
                        delegated_by_id: employee_id,
                    };

                    console.log("Deleting with payload:", payload);

                    const response = await PostDaligationDelete(payload);
                    console.log("Delete response:", response);

                    // Check success using status and error
                    if (response?.status === 200 && response?.error === false) {
                        const updated = delegations.filter((_, i) => i !== deleteIndex);
                        setDelegations(updated);
                        showAlert(`Delegation deleted. Reason: ${reason}`, "success");
                    } else {
                        showAlert(response?.message || "Failed to delete delegation.", "error");
                    }
                }
            } catch (error) {
                console.error("Delete failed:", error);
                showAlert("Failed to delete delegation.", "error");
            } finally {
                setDeleteIndex(null);
                setOpenDeleteDialog(false);
            }
        }
    };

    const isOverlapping = (
        startA: Dayjs,
        endA: Dayjs,
        startB: Dayjs,
        endB: Dayjs
    ) => {
        return startA.isBefore(endB) && endA.isAfter(startB);
    };

    const handleSave = async (index: number) => {
        const entry = delegations[index];

        if (!entry.fromDate || !entry.toDate || !entry.delegatedTo) {
            showAlert("Please fill all the fields before saving.", "warning");
            return;
        }

        const today = dayjs().startOf("day");
        if (entry.toDate.isBefore(today)) {
            showAlert("Cannot save delegation for past dates.", "warning");
            return;
        }

        const hasOverlap = delegations.some((other, i) => {
            if (i === index || !other.fromDate || !other.toDate) return false;
            return isOverlapping(entry.fromDate!, entry.toDate!, other.fromDate!, other.toDate!);
        });

        if (hasOverlap) {
            showAlert("Delegation dates cannot overlap with other entries.", "warning");
            return;
        }

        try {
            const payload = {
                approval_delegation_id: entry.delegationId,
                from_date: entry.fromDate.format("YYYY-MM-DD"),
                to_date: entry.toDate.format("YYYY-MM-DD"),
                delegated_to_id: entry.delegatedTo,
                delegated_by_id: employee_id,
            };
            console.log("save", payload)
            const response = await PostDaligationSave(payload);
            const savedId = response?.data?.delegation_id;

            const updated = [...delegations];
            updated[index] = {
                ...entry,
                isEditing: false,
                delegationId: savedId ?? entry.delegationId,
            };
            setDelegations(updated);
            showAlert("Delegation saved", "success");
        } catch (error) {
            console.error("Save failed:", error);
            showAlert("Failed to save delegation.", "error");
        }
    };

    const handleEditToggle = (index: number) => {
        const entry = delegations[index];
        const today = dayjs().startOf("day");

        if (!entry.isEditing && entry.toDate?.isBefore(today)) {
            showAlert("Cannot edit past delegations.", "warning");
            return;
        }

        if (entry.isEditing) {
            handleSave(index);
        } else {
            const updated = [...delegations];
            updated[index].isEditing = true;
            setDelegations(updated);
        }
    };

    return {
        delegations,
        employeeOptions,
        alert,
        openDeleteDialog,
        handleChange,
        handleAdd,
        handleDelete,
        handleEditToggle,
        handleAlertClose,
        setOpenDeleteDialog,
        handleConfirmDelete,
    };
};
