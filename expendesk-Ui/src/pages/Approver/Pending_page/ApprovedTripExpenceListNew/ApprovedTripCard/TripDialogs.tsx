import React, { memo } from "react";
import ApproveVoucherDialog from "../../../../../components/Dialog/ApproveVoucherDialog";
import RejectVoucherDialog from "../../../../../components/Dialog/RejectVoucherDialog";

interface TripDialogsProps {
  openApproveDialog: boolean;
  openRejectedModal: boolean;
  approveData: any;
  rejectData: any;
  approveSource: "trip" | "consolidated" | null;
  rejectSource: "trip" | "consolidated" | null;
  onApproveSubmit: (context?: any) => void;
  onRejectSubmit: (reason: string, context?: any) => void;
  onCloseApprove: () => void;
  onCloseReject: () => void;
  differentVoucherMap?: any
}

const TripDialogs = memo<TripDialogsProps>(({
  openApproveDialog,
  openRejectedModal,
  approveData,
  rejectData,
  approveSource,
  rejectSource,
  differentVoucherMap,
  onApproveSubmit,
  onRejectSubmit,
  onCloseApprove,
  onCloseReject,
}) => {

  return (
    <>
      {openRejectedModal && (
        <RejectVoucherDialog
          open={openRejectedModal}
          onClose={onCloseReject}
          onReject={(reason: string) =>
            onRejectSubmit(reason, {
              source: rejectSource ?? undefined,
              data: rejectData,
            })
          }
          // title="Reject Voucher"
          voucherId={rejectData?.id || null}
        />
      )}

      {openApproveDialog && (
        <ApproveVoucherDialog
          open={openApproveDialog}
          onClose={onCloseApprove}
          onApprove={() =>
            onApproveSubmit({
              source: approveSource ?? undefined,
              data: approveData,
            })
          }
          context={{
            source: approveSource ?? undefined,
            data: approveData,
          }}
          title="Approve Voucher"
          message={
            (() => {
              const selectedIdsMap = approveData?.selectedIdsMap as Record<string, number[]> | undefined;
              if (!selectedIdsMap || !differentVoucherMap) return "Are you sure you want to approve this entire Bill?";

              const hasModifiedVoucher = Object.entries(selectedIdsMap).some(
                ([groupId, voucherIds]) => {
                  const diffVoucherIds = differentVoucherMap[groupId] || [];
                  return Array.isArray(voucherIds) && voucherIds.some((id) => diffVoucherIds.includes(id));
                }
              );

              return hasModifiedVoucher
                ? "This voucher has been modified. Are you sure you want to approve this entire Bill?"
                : "Are you sure you want to approve this entire Bill?";
            })()
          }
        />
      )}
    </>
  );
});

export default TripDialogs;
