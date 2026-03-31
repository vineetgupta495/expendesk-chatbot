import React, { useState } from "react";
import { Box, Button, TextField, Grid, Tooltip } from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RejectionDialog from "../../../../../../components/ApproverDialogs/RejectionDialog";
import QueryDialog from "../../../../../../components/ApproverDialogs/QueryDialog";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import UndoIcon from '@mui/icons-material/Undo';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { PostRevokeQuery } from "../../../../../../server/api/postRevokeQuery";
import { GetApproverQueryVoucherList } from "../../../../../../server/api/GetApproverQuery";
import { useQueryClient } from "@tanstack/react-query";

interface HotelActionsProps {
  onApprove: (approvalAmount: string) => void;
  onReject: (rejectionReason: string) => void;
  onQuery: (queryMessage?: string) => void;
  onRevertQuery?: () => void;
  onShowQueryDetails?: () => void;
  defaultAmount?: number;
  disabled?: boolean;
  expenseStatus: string; 
  taskId: number;
}

const HotelHeaderActions: React.FC<HotelActionsProps> = ({
  onApprove,
  onReject,
  onQuery,
  onRevertQuery,
  defaultAmount = 0,
  disabled = false,
  expenseStatus,
  taskId
}) => {
  const [approvalAmount, setApprovalAmount] = useState<string>(defaultAmount.toString());
  const [openRejectionDialog, setOpenRejectionDialog] = useState<boolean>(false);
  const [openQueryDialog, setOpenQueryDialog] = useState<boolean>(false);
const queryClient = useQueryClient();
  const handleApprove = () => {
    if (approvalAmount && parseFloat(approvalAmount) >= 0) {
      onApprove(approvalAmount);
    }
  };

  const handleRejectClick = () => {
    setOpenRejectionDialog(true);
  };

  const handleConfirmReject = (rejectionReason: string) => {
    onReject(rejectionReason);
  };

  const handleQuery = (queryMessage: string) => {
    onQuery(queryMessage);
    queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
  };

  const handleRevertQuery = async () => {
    try {
      console.log("Revert query action triggered", taskId);
      await PostRevokeQuery(taskId);
       queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
      console.log("Query reverted successfully");
      if (onRevertQuery) {
        onRevertQuery();
      }
    } catch (error) {
      console.error("Error reverting query:", error);
    }
  };
  const handleShowQueryDetails = async() => {
    try{
      const response = await GetApproverQueryVoucherList({
        task_id: taskId,
      });
      queryClient.invalidateQueries({
          queryKey: ["myQueriesCount"],
        });
      const taskList = response.data || [];
   
      const sortedTasks = taskList.sort(
        (a: any, b: any) => a.task_id - b.task_id
      );
   
      const mergedThread = sortedTasks
        .flatMap((task: any) => task.queries || [])
        .map((q: any) => ({
          query_id: q.query_id,
          query_text: q.query_text,
          query_response: q.query_response,
          response_by: q.response_by,
          response_on: q.response_on,
        }));
    
    }
    catch(error){
      console.error("Error fetching query details:", error);
    }

  };

  const renderActionButtons = () => {
    const isQueried = expenseStatus === "Q";
    const tooltipMessage = "Revert query to activate the actions";

    const approveButton = (
      <Button
        variant="contained"
        color="success"
        size="small"
        startIcon={<CheckCircleIcon />}
        onClick={handleApprove}
        disabled={disabled || isQueried || !approvalAmount || parseFloat(approvalAmount) < 0}
        sx={{
          fontSize: '0.75rem',
          minWidth: '80px',
          maxWidth: '130px',
        }}
      >
        Approve
      </Button>
    );

    const rejectButton = (
      <Button
        variant="contained"
        color="error"
        size="small"
        startIcon={<CancelIcon />}
        onClick={handleRejectClick}
        disabled={disabled || isQueried}
        sx={{
          fontSize: '0.75rem',
          minWidth: '80px',
          maxWidth: '120px',
        }}
      >
        Reject
      </Button>
    );

    const queryButton = (
      <Button
        variant="contained"
        color="warning"
        size="small"
        startIcon={<HelpOutlineIcon />}
        onClick={() => setOpenQueryDialog(true)}
        disabled={disabled || isQueried}
        sx={{
          fontSize: '0.75rem',
          minWidth: '80px',
          maxWidth: '120px',
        }}
      >
        Query
      </Button>
    );

    // Query-specific buttons
    const revertQueryButton = (
      <Button
        variant="contained"
        color="primary"
        size="small"
        startIcon={<UndoIcon />}
        onClick={handleRevertQuery}
        disabled={disabled}
        sx={{
          fontSize: '0.75rem',
          minWidth: '120px',
          maxWidth: '150px',
        }}
      >
        Revert Query
      </Button>
    );

    const showQueryDetailsButton = (
      <Button
        variant="outlined"
        color="info"
        size="small"
        startIcon={<VisibilityIcon />}
        onClick={handleShowQueryDetails}
        disabled={disabled}
        sx={{
          fontSize: '0.75rem',
          minWidth: '120px',
          maxWidth: '160px',
        }}
      >
        Query Details
      </Button>
    );

    // If status is Q, show query-specific buttons and disabled standard buttons
    if (isQueried) {
      return (
        <>
          <Tooltip title={tooltipMessage} arrow>
            <span>{approveButton}</span>
          </Tooltip>
          <Tooltip title={tooltipMessage} arrow>
            <span>{rejectButton}</span>
          </Tooltip>
          <Tooltip title={tooltipMessage} arrow>
            <span>{queryButton}</span>
          </Tooltip>
          {revertQueryButton}
          {showQueryDetailsButton}
        </>
      );
    }

    // Normal state - show standard buttons
    return (
      <>
        {approveButton}
        {rejectButton}
        {queryButton}
      </>
    );
  };

  return (
    <>
      <Box
        sx={{
          p: 1,
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
          bgcolor: "grey.25",
        }}
      >
        <Grid container spacing={1} alignItems="center">
          {/* Approval Amount Field - Always show but disable when status is Q */}
          <Grid item xs={12} sm={4} md={4} lg={3}>
            <TextField
              label="Approval Amount"
              value={approvalAmount}
              onChange={(e) => setApprovalAmount(e.target.value)}
              type="number"
              size="small"
              fullWidth
              disabled={disabled || expenseStatus === "Q"}
              inputProps={{ min: 0, step: "0.01" }}
              sx={{
                '& .MuiInputLabel-root': {
                  fontSize: '0.875rem',
                },
                '& .MuiInputBase-input': {
                  fontSize: '0.875rem',
                },
              }}
            />
          </Grid>

          {/* Buttons Container */}
          <Grid item xs={12} sm={8} md={8} lg={9}>
            <Box sx={{ 
              display: 'flex', 
              gap: 1, 
              justifyContent: 'flex-end',
              flexWrap: 'wrap'
            }}>
              {renderActionButtons()}
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Rejection Dialog */}
      <RejectionDialog
        open={openRejectionDialog}
        onClose={() => setOpenRejectionDialog(false)}
        onConfirmReject={handleConfirmReject}
        //title="Rejection Reason"
      />

      {/* Query Dialog */}
      <QueryDialog
        open={openQueryDialog}
        onClose={() => setOpenQueryDialog(false)}
        onConfirmsendQuery={handleQuery}
        title="Query Message"
      />
    </>
  );
};

export default HotelHeaderActions;

