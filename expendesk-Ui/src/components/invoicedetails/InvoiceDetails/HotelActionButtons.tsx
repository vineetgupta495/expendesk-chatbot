import React, { useMemo, useState } from "react";
import { Stack, Button, TextField } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import QueryVoucherDialog from "../../Dialog/QueryVoucherDialog";
import { useTranslation } from "react-i18next";
import RejectVoucherDialog from "../../Dialog/RejectVoucherDialog";
import ApproveVoucherDialog from "../../Dialog/ApproveVoucherDialog";

interface ActionButtonsProps {
  approvedAmount: number;
  setApprovedAmount: (val: number) => void;
  handleWorkflowAction: (
    workflowAction: "A" | "R" | "Q",
    workflowComment?: string | null
  ) => Promise<void>;
  voucherId: number;
  isDisabled?: boolean;
  comparisonResult?:any
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  approvedAmount,
  setApprovedAmount,
  handleWorkflowAction,
  voucherId,
  isDisabled = false,
  comparisonResult
}) => {
  const { t } = useTranslation()
  const [isQueryDialogOpen, setQueryDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);

  const openQueryDialog = () => {
    setQueryDialogOpen(true);
  };

  const closeQueryDialog = () => {
    setQueryDialogOpen(false);
  };

  const sendQuery = (comment: string) => {
    handleWorkflowAction("Q", comment);
  };
  const isRejectDialogOpen = () => {
    setRejectDialogOpen(true);
  };
  const closeRejectDialog = () => {
    setRejectDialogOpen(false);
  };
  const isApproveDialogOpen = () => {
    setApproveDialogOpen(true);
  };
  const closeApproveDialog = () => {
    setApproveDialogOpen(false);
  };

  const onReject = (reason: string) => {
    handleWorkflowAction("R", reason);
  }
  const onApprove = () => {
    handleWorkflowAction("A");
  }

  const approveMessage = useMemo(
    () =>
      comparisonResult?.different
        ? "This voucher has been modified. Are you sure you want to approve this entire Bill?"
        : "Are you sure you want to approve this entire Bill?",
    [comparisonResult]
  );
  return (
    <Stack direction="row" spacing={1} sx={{ maxWidth: 500 }}>
      <TextField
        fullWidth
        size="small"
        label={t("common.ApprovedAmount")}
        type="number"
        variant="outlined"
        value={approvedAmount}
        onChange={(e) => setApprovedAmount(Number(e.target.value))}
        sx={{ maxWidth: 200 }}
        disabled={isDisabled}
      />
      <Button
        variant="contained"
        color="success"
        size="small"
        startIcon={<CheckCircleOutlineIcon />}
        onClick={isApproveDialogOpen}
        disabled={isDisabled}
      >
        {t("common.button.Approve")}
      </Button>
      <Button
        variant="outlined"
        color="error"
        size="small"
        startIcon={<CancelOutlinedIcon />}
        onClick={isRejectDialogOpen}
        disabled={isDisabled}
      >
        {t("common.button.Reject")}
      </Button>
      <Button
        variant="outlined"
        color="primary"
        size="small"
        startIcon={<HelpOutlineIcon />}
        onClick={openQueryDialog}
        disabled={isDisabled}
      >
        {t("common.button.Query")}
      </Button>
      <QueryVoucherDialog
        open={isQueryDialogOpen}
        onClose={closeQueryDialog}
        onSend={(comment) => {
          sendQuery(comment);
          closeQueryDialog();
        }}
        voucherId={voucherId}
      />
      <RejectVoucherDialog
        open={rejectDialogOpen}
        onClose={closeRejectDialog}
        onReject={(reason) => {
          onReject(reason);
          closeRejectDialog();
        }}
        // title="Reject Voucher"
        voucherId={voucherId}
      />

      <ApproveVoucherDialog
        open={approveDialogOpen}
        onClose={closeApproveDialog}
        onApprove={() => {
          onApprove();
          closeApproveDialog();
        }}
        title="Approve Voucher"
        message={approveMessage}
      />
    </Stack>
  );
};

export default ActionButtons;
