import React from "react";
import { Box } from "@mui/material";
import ApproverReSubmitButton from "./ActionButtons/Resubmit/ApproverResubmit";
import ApproverReSubmitPreviousButton from "./ApproverPreviousAction";

interface ActionButtonsProps {
  isDisableActionButtons: boolean;
  fromApproverSentBack?: boolean;
  currentData: any;
  currentIndex: number;
  queries: any[];
  answer: string;
  onResubmitSuccess: () => void;
  onAnswerChange?: (val: string) => void;
}

const ApproverActionButtons: React.FC<ActionButtonsProps> = ({
  isDisableActionButtons,
  fromApproverSentBack,
  currentData,
  currentIndex,
  queries,
  answer,
  onResubmitSuccess,
  onAnswerChange
}) => {
  if (!isDisableActionButtons) return null;

  if (fromApproverSentBack) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          position: "relative",
        }}
      >
         <ApproverReSubmitPreviousButton
          currentData={currentData}
          currentIndex={currentIndex}
          queries={queries}
          answer={answer}
          onAnswerChange={onAnswerChange}
          onSuccess={onResubmitSuccess}
        />
        <ApproverReSubmitButton
          currentData={currentData}
          currentIndex={currentIndex}
          queries={queries}
          answer={answer}
          onAnswerChange={onAnswerChange}
          onSuccess={onResubmitSuccess}
        />
      </Box>
    );
  }

  return null;
};

export default ApproverActionButtons;
