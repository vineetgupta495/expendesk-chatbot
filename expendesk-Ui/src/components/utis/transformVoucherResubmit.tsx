import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";
import { ConsolidationList, ResubmitVoucherInterface } from "../../intefaces/ResubmitVoucherInterface";

export function transformVoucherData(inputArray: VoucherExtractedData[]): ResubmitVoucherInterface {
    const updatedVoucherList = inputArray.map(voucher => {
        const updatedVoucher = {
            ...voucher,
        };
        if (
            voucher.invoice_type === "Hotel" &&
            Array.isArray(voucher.service_breakage) &&
            voucher.service_breakage.length > 0 &&
            voucher.claimed_amount &&
            voucher.total_amount
        ) {
            const totalAmount = Number.parseInt(voucher.total_amount, 10);
            const claimedAmount = typeof voucher.claimed_amount === 'string' 
                ? Number.parseInt(voucher.claimed_amount, 10) 
                : voucher.claimed_amount;
            
            if (!Number.isNaN(totalAmount) && !Number.isNaN(claimedAmount) && totalAmount > 0) {
                const ratio = claimedAmount / totalAmount;

                updatedVoucher.service_breakage = voucher.service_breakage.map(serviceBreakage => ({
                    ...serviceBreakage,
                    claimed_amount: String(ratio * (Number.parseFloat(serviceBreakage.amount.toString())+Number.parseFloat(serviceBreakage.sgst_amount.toString())+Number.parseFloat(serviceBreakage.cgst_amount.toString())))
                }));
                
            }
        }

        return updatedVoucher;
    });

    const result: ResubmitVoucherInterface = {
        voucher_list: updatedVoucherList,
        consolidation_list: [],
        trip_remarks: "",
        is_trip: "N",
        is_resubmit: "Y"
    };
    

    // Check if any voucher has a non-null trip_id
    const hasTrip: boolean = updatedVoucherList.some(voucher => voucher.trip_id !== null);
    result.is_trip = hasTrip ? "Y" : "N";

    // Create consolidation list by grouping vouchers by date and expense_type_id
    const consolidationMap = new Map<string, ConsolidationList>();

    updatedVoucherList.forEach(voucher => {
        // Determine expense_type_id: use from service_breakage if available, otherwise from voucher
        let expenseTypeId: number;

        if (
            voucher.invoice_type === "Hotel" &&
            Array.isArray(voucher.service_breakage) &&
            voucher.service_breakage.length > 0
        ) {
            expenseTypeId = voucher.service_breakage[0].expense_type_id;
        } else {
            expenseTypeId = voucher.expense_type_id ?? 0;
        }

        const key: string = `${voucher.invoice_date}_${expenseTypeId}`;

        if (!consolidationMap.has(key)) {
            consolidationMap.set(key, {
                consolidation_date: voucher.invoice_date,
                expense_type_id: expenseTypeId,
                remarks: ""
            });
        }
    });

    // Convert map to array
    result.consolidation_list = Array.from(consolidationMap.values());

    return result;
}

