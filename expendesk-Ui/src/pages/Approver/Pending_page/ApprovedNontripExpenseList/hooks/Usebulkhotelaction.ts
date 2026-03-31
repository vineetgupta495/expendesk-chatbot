import { useState } from "react";
import { PostWorkflowActionForHotel } from "../../../../../server/api/postWorkflowActionForHotel";

interface UseBulkHotelActionProps {
  fetchInvoiceGroups: () => void | Promise<any>;
}


export const isHotelGroupActionable = (hotelGroup: any): boolean => {
  const consolidations: any[] = hotelGroup.consolidation_list || [];

  if (consolidations.length === 0) return false;

  // Group is actionable only if at least one voucher is still pending
  return consolidations.some((consolidation: any) => {
    const vouchers: any[] = consolidation.voucher_list || [];
    return vouchers.some(
      (v: any) => v.action_type !== "A" && v.action_type !== "X" && v.action_type !== "R"
    );
  });
};

export const useBulkHotelAction = ({ fetchInvoiceGroups }: UseBulkHotelActionProps) => {
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    type: "success" as "success" | "error",
    message: "",
  });

  const _buildHotelPayload = (
    hotelGroups: any[],
    action: "A" | "R",
    reason: string
  ) => {
    const approval_voucher_hotel_list: any[] = [];

    for (const group of hotelGroups) {
      const hotelDetails = group.hotel_details;
      const consList: any[] = group.consolidation_list || [];

      const allVouchers = consList.flatMap((consolidation: any) =>
        consolidation.voucher_list || []
      );

      if (allVouchers.length === 0) continue;

      const claimedAmount = parseFloat(hotelDetails?.claimed_amount || "0");


      const proportion = action === "R" ? 0 : (claimedAmount > 0 ? 1 : 1);

      const updatedVouchers = allVouchers.map((voucher: any) => ({
        ...voucher,
        approved_amount: voucher.claimed_amount * proportion,
      }));

      approval_voucher_hotel_list.push(...updatedVouchers);
    }

    return {
      voucher_short_list: [],
      consolidation_list: [],
      approval_voucher_header_hotel: {
        work_flow_action: action,
        work_flow_comment: reason,
        approval_voucher_hotel_list,
      },
    };
  };

  const handleBulkHotelApprove = async (selectedHotelGroups: any[]) => {
    if (!selectedHotelGroups.length) return;

    setLoading(true);
    try {
      const payload = _buildHotelPayload(selectedHotelGroups, "A", "");

      if (payload.approval_voucher_header_hotel.approval_voucher_hotel_list.length === 0) {
        setAlert({ open: true, type: "error", message: "No eligible hotel vouchers found for bulk approval!" });
        return;
      }

      const response = await PostWorkflowActionForHotel(payload);
      const resData = response?.data || response;

      if (resData?.success || resData?.status === "success" || response?.status === 200) {
        setAlert({ open: true, type: "success", message: "Hotel vouchers approved successfully!" });
        await fetchInvoiceGroups();
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Bulk hotel approval failed!" });
      }
    } catch (error: any) {
      console.error("Bulk Hotel Approval Error:", error);
      setAlert({
        open: true, type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  /** Single API call to reject all selected hotel groups */
  const handleBulkHotelReject = async (selectedHotelGroups: any[], reason: string) => {
    if (!selectedHotelGroups.length) return;

    setLoading(true);
    try {
      const payload = _buildHotelPayload(selectedHotelGroups, "R", reason);

      if (payload.approval_voucher_header_hotel.approval_voucher_hotel_list.length === 0) {
        setAlert({ open: true, type: "error", message: "No eligible hotel vouchers found for bulk rejection!" });
        return;
      }

      const response = await PostWorkflowActionForHotel(payload);
      const resData = response?.data || response;

      if (resData?.success || resData?.status === "success" || response?.status === 200) {
        setAlert({ open: true, type: "success", message: "Hotel vouchers rejected successfully!" });
        await fetchInvoiceGroups();
      } else {
        setAlert({ open: true, type: "error", message: resData?.message || "Bulk hotel rejection failed!" });
      }
    } catch (error: any) {
      console.error("Bulk Hotel Rejection Error:", error);
      setAlert({
        open: true, type: "error",
        message: error?.response?.data?.message || error?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    alert,
    setAlert,
    handleBulkHotelApprove,
    handleBulkHotelReject,
  };
};