import React, { useEffect } from "react";
import LoadingBackdrop from "../../../../../../components/Loader/Loader";
import TripDataGrid from "./TripDataGrid";
import { useTripApi } from "./useTripApi";

interface Props {
  isLoading?: boolean;
  onClose?: (tripId: number | null, tripData: any, draftFileData?: any, savedFileData?: any, comparisonResult?: any) => void;
  backSignal?: number;
  onEditTrip: (rowData: any) => void;
  isDirectIconNeeded?: boolean;
  onGoToSubmit?: (tripId: number | null, tripData: any, draftFileData?: any, savedFileData?: any, comparisonResult?: any) => void;
  onLoadingComplete?: () => void;
}

const CurrentTripList: React.FC<Props> = ({ isLoading, onClose, backSignal, onEditTrip,
  isDirectIconNeeded = false,
  onGoToSubmit,
  onLoadingComplete,
}) => {

  const { trips, handleNavigate, isProcessing, handleGoToSubmit, fetchTripData } = useTripApi(isLoading, backSignal, onClose, onGoToSubmit);
  useEffect(() => {
    if (!isProcessing) {
      onLoadingComplete?.();
    }
  }, [isProcessing]);
  return (
    <>
      <LoadingBackdrop open={isProcessing} />
      <TripDataGrid
        trips={trips as any}
        onNavigate={handleNavigate}
        onEditTrip={onEditTrip}
        isDirectIconNeeded={isDirectIconNeeded}
        onGoToSubmit={handleGoToSubmit}
        onRefresh={fetchTripData}
      />
    </>
  );
};

export default CurrentTripList;