import React from 'react';
import RejectVoucherDialog from '../../../../../components/Dialog/RejectVoucherDialog';
import ApproveVoucherDialog from '../../../../../components/Dialog/ApproveVoucherDialog';


interface VoucherModalsProps {
  openRejectedModal: boolean;
  setOpenRejectedModal: (open: boolean) => void;
  openApproveDialog: boolean;
  setOpenApproveDialog: (open: boolean) => void;
  handleRejectSubmit: (reason: string, options: { data: any }) => void;
  handleApproveSubmit: () => void;
  rejectData: any;
  approveData: any;
  consolidation?: any;
}

const VoucherModals: React.FC<VoucherModalsProps> = ({
  openRejectedModal,
  setOpenRejectedModal,
  openApproveDialog,
  setOpenApproveDialog,
  handleRejectSubmit,
  handleApproveSubmit,
  rejectData,
  approveData,
  consolidation
}) => {

  return (
    <>
      <RejectVoucherDialog
        open={openRejectedModal}
        onClose={() => setOpenRejectedModal(false)}
        onReject={(reason: string) =>
          handleRejectSubmit(reason, {
            data: rejectData,
          })
        }
        // title="Reject Voucher"
        voucherId={rejectData?.id || null}
      />

      <ApproveVoucherDialog
        open={openApproveDialog}
        onClose={() => setOpenApproveDialog(false)}
        onApprove={handleApproveSubmit}
        context={{ data: approveData }}
        title="Approve Voucher"
        message={
          consolidation?.voucher_list?.some((v: { different: any; }) => v.different)
            ? "This voucher has been modified. Are you sure you want to approve this entire Bill?"
            : "Are you sure you want to approve this entire Bill?"
        }
      />
    </>
  );
};

export default VoucherModals;
