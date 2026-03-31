import React from "react";
import RejectVoucherDialog from "../../Dialog/RejectVoucherDialog";
import ApproveVoucherDialog from "../../Dialog/ApproveVoucherDialog";
import QueryVoucherDialog from "../../Dialog/QueryVoucherDialog";

interface WorkflowDialogsProps {
  rejectDialogOpen: boolean;
  approveDialogOpen: boolean;
  queryDialogOpen: boolean;
  voucherId: string;
  approveMessage: string;
  onRejectClose: () => void;
  onApproveClose: () => void;
  onQueryClose: () => void;
  onRejectSubmit: (reason: string) => void;
  onApproveSubmit: () => void;
  onQuerySubmit: (comment: string) => void;
}

export const WorkflowDialogs: React.FC<WorkflowDialogsProps> = ({
  rejectDialogOpen,
  approveDialogOpen,
  queryDialogOpen,
  voucherId,
  approveMessage,
  onRejectClose,
  onApproveClose,
  onQueryClose,
  onRejectSubmit,
  onApproveSubmit,
  onQuerySubmit,
}) => {
  return (
    <>
      <RejectVoucherDialog
        open={rejectDialogOpen}
        onClose={onRejectClose}
        onReject={onRejectSubmit}
        // title="Reject Voucher"
        voucherId={voucherId}
      />

      <ApproveVoucherDialog
        open={approveDialogOpen}
        onClose={onApproveClose}
        onApprove={onApproveSubmit}
        title="Approve Voucher"
        message={approveMessage}
      />

      <QueryVoucherDialog
        open={queryDialogOpen}
        onClose={onQueryClose}
        onSend={onQuerySubmit}
        voucherId={voucherId}
      />
    </>
  );
};