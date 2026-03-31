import { isHtmlElement } from "react-router-dom/dist/dom";

export const transformTripData = (data: any[]) => {
  return data.flatMap((trip) => {
    return trip.consolidation_list.map((item: ConsolidationItem) => {
      let approvedAmount = 0;
      let rejectedAmount = 0;
      let pendingAmount = 0;
      let totalExpenses = 0;

      item.voucher_list.forEach((voucher: Voucher) => {
        if (voucher.action_type === 'A') approvedAmount += Number(voucher.approved_amount || 0);
        if (voucher.action_type === 'R') rejectedAmount += Number(voucher.claimed_amount || 0);
        if (voucher.action_type === 'S') pendingAmount += Number(voucher.claimed_amount || 0);
        totalExpenses += Number(voucher.claimed_amount || 0);
      });

      const totalVouchers = item.voucher_list.length;
      const countApproved = item.voucher_list.filter((v: Voucher) => v.action_type === 'A').length;
      const countRejected = item.voucher_list.filter((v: Voucher) => v.action_type === 'R').length;

      let status: 'Approved' | 'Rejected' | 'Partially Approved' | 'Pending' = 'Pending';
      if (countRejected === totalVouchers) status = 'Rejected';
      else if (countApproved === totalVouchers) status = 'Approved';
      else if (countApproved + countRejected === totalVouchers) status = 'Partially Approved';

      return {
        id: item.consolidation_id,
        date: item.consolidation_date,
        category: item.expense_type,
        totalExpenses,
        approvedAmount,
        rejectedAmount,
        pendingAmount,
        employee_name: trip.employee_name,
        department_name: trip.department_name,
        employee_id: trip.employee_id,
        employee_code: trip.employee_code,
        trip_name: trip.trip_name,
        status,
      };
    });

    interface Voucher {
      voucher_id: number;
      action_type: 'A' | 'R' | string;
      claimed_amount: number | string;
      approved_amount: number | string;
      voucher_amount: number | string;
    }

    interface ConsolidationItem {
      consolidation_id: number;
      consolidation_date: string;
      expense_type: string;
      voucher_list: Voucher[];
    }

    interface MockVoucherData {
      employee_name: string;
      consolidation_list: ConsolidationItem[];
    }
  });
};


