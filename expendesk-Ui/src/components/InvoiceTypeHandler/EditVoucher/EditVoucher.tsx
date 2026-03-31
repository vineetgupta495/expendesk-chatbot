import { CardContent, DialogContent } from "@mui/material";
import { useEffect, useState } from "react";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";
import FormActionButtons from "./EditVoucherActionButton";
import EditVoucherTable from "./EditVoucherTable";
import RemainingAmountCard from "./RemainingAmountCard";
import VoucherViewDialog from "./EditVoucherViewDialog";
import LoadingBackdrop from "../../Loader/Loader";
import CustomAlert from "../../Alert/CustomAlert";
import { useEditVoucherHandlers } from "./useEditVoucherHandlers";
import { useTranslation } from "react-i18next";

interface FormData {
    invoice_type: string;
    total_amount: string;
    invoice_date: string;
    claimed_amount: string;
}

interface EditVoucherProps {
    voucher: VoucherExtractedData[] | VoucherExtractedData;
    onClose: () => void;
    expense?: any;
    onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
    onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;
    tableData: any;
    source: 'submit' | 'self' | null;
}


export const EditVoucher = ({
    voucher,
    onClose,
    expense,
    onEligibilityCheckResponse,
    onDraftSaved,
    tableData,
    source,
}: EditVoucherProps) => {
    const { t } = useTranslation();
    const vouchers = Array.isArray(voucher) ? voucher : [voucher];
    const [formDataList, setFormDataList] = useState<FormData[]>([]);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedVoucherIndex, setSelectedVoucherIndex] = useState<number | null>(null);
    const [expenseAmount, setExpenseAmount] = useState(0);
    const [alert, setAlert] = useState<{ open: boolean; type: 'success' | 'error'; message: string }>({
        open: false,
        type: 'success',
        message: '',
    });

    useEffect(() => {
        const initialForms = vouchers.map((v) => ({
            invoice_type: v.invoice_type || "",
            total_amount:
                v.total_amount !== "N/A" && v.total_amount
                    ? String(v.total_amount)
                    : "",
            invoice_date: v.invoice_date || "",
            claimed_amount: v.claimed_amount ? String(v.claimed_amount) : "",
        }));

        setFormDataList(initialForms);
    }, [voucher]);

    const onAlert = (type: 'success' | 'error', message: string) => {
        setAlert({ open: true, type, message });
    };

    const handleClaimedAmountChange = (index: number, value: string) => {
        setFormDataList((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], claimed_amount: value };

            const newTotal = updated.reduce(
                (sum, item) => sum + (Number(item.claimed_amount) || 0),
                0
            );
            setExpenseAmount(newTotal);

            return updated;
        });
    };

    const handleViewVoucher = (index: number) => {
        setSelectedVoucherIndex(index);
        setViewDialogOpen(true);
    };

    const handleCloseViewDialog = () => {
        setViewDialogOpen(false);
        setSelectedVoucherIndex(null);
    };

const { isLoading, handleSaveAll } = useEditVoucherHandlers(
    onAlert,
    onEligibilityCheckResponse,
    onDraftSaved,
    onClose,
    source
  );

    const isSaveDisabled = formDataList.some(
        (f) => !f.claimed_amount?.trim()
    );

    const remainingAmount = expense?.remaining_amount ?? 0;
    const isNegativeBalance = remainingAmount < 0;

    return (
        <>
            <LoadingBackdrop open={isLoading} />
            <DialogContent sx={{ p: 0 }}>
                <CardContent sx={{ p: 0 }}>
                    <RemainingAmountCard
                        remainingAmount={remainingAmount}
                        isNegativeBalance={isNegativeBalance}
                        expenseAmount={expenseAmount}
                        expense={expense}
                        setExpenseAmount={setExpenseAmount}
                    />
                    <EditVoucherTable
                        vouchers={vouchers}
                        formDataList={formDataList}
                        handleClaimedAmountChange={handleClaimedAmountChange}
                        handleViewVoucher={handleViewVoucher}
                    />
                    <FormActionButtons
                        onClose={onClose}
                        onSave={() => handleSaveAll(vouchers, formDataList, tableData)} 
                        saveLabel={t("selfValidation.EditVouchersDialog.SaveAsDraft")}
                        isDisabled={isSaveDisabled}
                        tooltip="Save as DraftSave this vouchers as draft"
                    />
                    <VoucherViewDialog
                        open={viewDialogOpen}
                        onClose={handleCloseViewDialog}
                        vouchers={vouchers}
                        selectedVoucherIndex={selectedVoucherIndex}
                    />
                </CardContent>
            </DialogContent>
            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ ...alert, open: false })}
            />
        </>
    );
};