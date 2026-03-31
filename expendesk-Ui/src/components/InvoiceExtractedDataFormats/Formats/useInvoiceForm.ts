import { useState, useEffect } from "react";

import { format } from "date-fns";
import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";


interface UseInvoiceFormProps {
  data: VoucherExtractedData;
  onFormDataChange?: (updatedData: VoucherExtractedData) => void;
}

export const useInvoiceForm = ({ data, onFormDataChange }: UseInvoiceFormProps) => {
  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string
  }>({
    open: false,
    type: 'success',
    message: '',
  });
  const formatAmount = (value: any): string => {
    const num = Number(value);
    if (isNaN(num)) return "0.00";
    return num.toFixed(2);
  };

  const initializeFormData = (sourceData: VoucherExtractedData): VoucherExtractedData => ({
    ...sourceData,
    // total_amount: sourceData.total_amount || "",
    // sgst_amount: sourceData.sgst_amount || "",
    // cgst_amount: sourceData.cgst_amount || "",
    total_amount: sourceData.total_amount,
    sgst_amount: sourceData.sgst_amount,
    cgst_amount: sourceData.cgst_amount,
    merchant_name: sourceData.merchant_name || "",
    invoice_no: sourceData.invoice_no || "",
    payment_mode: sourceData.payment_mode || "",
    invoice_type: sourceData.invoice_type || "",
    invoice_date: sourceData.invoice_date || new Date().toISOString(),
    total_pax: sourceData.total_pax || null,
    file_name: sourceData.file_name || "",
    hash_text: sourceData.hash_text || "",
    single_expense: sourceData.single_expense || null,
    contains_liquor: sourceData.contains_liquor || "",
    status: sourceData.status || "",
    is_duplicate: sourceData.is_duplicate || "false",
    allow: sourceData.allow || "Y",
    liquor_items: sourceData.liquor_items || [],
    currency: sourceData.currency || "INR",
    expense_type_id: sourceData.expense_type_id || null,

    // amount: sourceData.amount || "",
    // approved_amount: sourceData.approved_amount || "",
    // claimed_amount: sourceData.claimed_amount || "",
    // current_task_approved_amount: sourceData.current_task_approved_amount || "0",
    amount: sourceData.amount,
    approved_amount: sourceData.approved_amount,
    claimed_amount: sourceData.claimed_amount,
    current_task_approved_amount: sourceData.current_task_approved_amount,
    is_deleted: sourceData.is_deleted || "N",
    service_breakage: (sourceData.service_breakage || []).map((item) => ({
      ...item,
      is_deleted: item.is_deleted ?? "N",
    })),
    mode_of_travel: sourceData.mode_of_travel || "",
    travel_class: sourceData.travel_class || "",
    vehicle_fuel_type: sourceData.vehicle_fuel_type || "",
    vehicle_type: sourceData.vehicle_type || "",
    cab_type: sourceData.cab_type || "",
  });

  const [formData, setFormData] = useState<VoucherExtractedData>(
    initializeFormData(data)
  );

  useEffect(() => {
    setFormData(initializeFormData(data));
  }, [data]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const previousExpenseTypeId = formData.expense_type_id;

    if (
      name === "claimed_amount" &&
      Number(value) > Number(formData.total_amount || 0)
    ) {
      setAlert({
        open: true,
        type: "error",
        message: "Claimed amount cannot be greater than total amount.",
      });
      return;
    }
    let updatedValue = value;

    if (
      [
        "total_amount",
        "sgst_amount",
        "cgst_amount",
        "amount",
        "approved_amount",
        "claimed_amount",
        "current_task_approved_amount",
      ].includes(name)
    ) {
      updatedValue = value;
    }
    let updatedFormData = {
      ...formData,
      [name]: updatedValue,
      ...(name === "expense_type_id" && {
        prev_expense_type_id: previousExpenseTypeId,
        invoice_type: null,
      }),
      ...(name === "total_amount" && {
        claimed_amount: updatedValue,
      }),
    };

    setFormData(updatedFormData);

    if (onFormDataChange) {
      onFormDataChange(updatedFormData);
    }
  };

  const updateFormData = (updates: Partial<VoucherExtractedData>) => {
    const updatedFormData = {
      ...formData,
      ...updates,
    };
    setFormData(updatedFormData);
    if (onFormDataChange) {
      onFormDataChange(updatedFormData);
    }
  };

  return {
    formData,
    setFormData,
    handleChange,
    updateFormData,
    alert,
    setAlert,
  };
};