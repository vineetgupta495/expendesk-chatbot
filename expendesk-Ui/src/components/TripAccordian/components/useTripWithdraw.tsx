import { useState } from "react";
import { PostWithdrawTrip } from "../../../server/api/postWithdrawTrip";

  export const useTripWithdraw = (tripId: number, onClearSelection?: (value: boolean) => void) => {

  const [isTripWithDrawDialogOpen, setIsTripWithDrawDialogOpen] = useState(false);
  const [isTripWithdrawn, setIsTripWithdrawn] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleWithdrawTrip = () => {
    setIsTripWithDrawDialogOpen(true);
  };

  const handleConfirmWithdraw = async () => {
    setIsTripWithDrawDialogOpen(false);
    setIsProcessing(true);

    try {
      const tripWithdrawalPayload = { trip_id: tripId, is_deleted: "Y" };
      const response = await PostWithdrawTrip(tripWithdrawalPayload);

      if (!response) throw new Error("Network response was not ok");

      setIsTripWithdrawn(true);
      
    } catch (error) {
      alert("Some error occurred while withdrawing selected trip expense.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelWithdraw = () => {
    setIsTripWithDrawDialogOpen(false);
  };

  const handleSuccessClose = () => {
    setIsTripWithdrawn(false);
    onClearSelection?.(true);
  };

  return {
    isTripWithDrawDialogOpen,
    isTripWithdrawn,
    isProcessing,
    handleWithdrawTrip,
    handleConfirmWithdraw,
    handleCancelWithdraw,
    handleSuccessClose
  };
};