import { useCallback } from "react";
import { AlertState } from "../../../../intefaces/EmployeeCreationInterface";

export const useAlertHandlers = (setAlert: (alert: AlertState) => void) => {
    const handleAlert = useCallback((type: "success" | "error", message: string) => {
        setAlert({
            open: true,
            type,
            message,
        });
    }, [setAlert]);

    const closeAlert = useCallback(() => {
        setAlert({
            open: false,
            type: "success",
            message: "",
        });
    }, [setAlert]);

    return { handleAlert, closeAlert };
};
