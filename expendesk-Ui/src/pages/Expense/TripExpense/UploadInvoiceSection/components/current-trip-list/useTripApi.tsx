import { useState, useEffect } from "react";
import { GetDraftTrip } from "../../../../../../server/api/getDraftTrip";
import { GetDraftTripVoucher } from "../../../../../../server/api/getVoucherDraftsByTrip";
import { GetVoucherByTrip } from "../../../../../../server/api/getVouchersByTrip";
import { authService } from "../../../../../../services/api";
import { Trip } from "../../../../../../intefaces/TripListInterface";

export const useTripApi = (
  isLoading?: boolean,
  backSignal?: number,
  onClose?: Function,
  onGoToSubmit?: Function
) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const employee_id = authService.getEmployeeId();
  const parsedEmployeeId = parseInt(employee_id?.toString() || "0", 10);

  const fetchTripData = async () => {
    try {
      const response = await GetDraftTrip(parsedEmployeeId);
      if (!response) {
        throw new Error("Network response was not ok");
      }
      const data = await response.data;
      const rearrangedProducts: Trip[] = data.map(
        (product: any, index: number) => ({
          ...product,
          id: index + 1,
        })
      );
      setTrips(rearrangedProducts);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };


  const handleNavigate = async (
    tripId: string,
    tripName: string,
    from_date: string,
    to_date: string,
    project_code_list: string[],
    eligibility_type_id: number,
    description: string,
    advance_amount: number
  ) => {
    setIsProcessing(true);
    const trip_id = parseInt(tripId, 10);
    const trip_data = {
      from_date,
      to_date,
      trip_name: tripName,
      employee_id: employee_id,
      expense_status: "D",
      project_code_list,
      eligibility_type_id,
      description,
      advance_amount,
    };

    try {
      const apiResponse = await GetDraftTripVoucher(trip_id);
      const saveapiResponse = await GetVoucherByTrip(trip_id);

      console.log("API Responses:", apiResponse, saveapiResponse);

      if (!apiResponse && !saveapiResponse) {
        throw new Error("API request failed");
      }

      const draftdata = apiResponse.data.voucher_drafts;
      const comparisonResult = apiResponse.data.comparison_results;
      const finalsavedata = saveapiResponse.data;
      const recordData = draftdata || finalsavedata;

      setIsProcessing(false);

      //console.log("comparisonResult2",comparisonResult);

      if (onClose) {
        if (recordData) {
          onClose(trip_id, trip_data, draftdata, finalsavedata, comparisonResult);
        } else {
          onClose(trip_id, trip_data,comparisonResult);
        }
      }

      await fetchTripData();
    } catch (error) {
      setIsProcessing(false);
      alert("Some error occurred while navigating to the Add Expense page.");
      console.error("Error calling API:", error);
    }
  };

  

  const handleGoToSubmit = async (
    tripId: string,
    tripName: string,
    from_date: string,
    to_date: string,
    project_code_list: string[],
    eligibility_type_id: number,
    description: string
  ) => {
    setIsProcessing(true);
    const trip_id = parseInt(tripId, 10);
    const trip_data = {
      from_date,
      to_date,
      trip_name: tripName,
      employee_id: employee_id,
      expense_status: "D",
      project_code_list,
      eligibility_type_id,
      description,
    };

    try {
      const apiResponse = await GetDraftTripVoucher(trip_id);
      const saveapiResponse = await GetVoucherByTrip(trip_id);

      if (!apiResponse && !saveapiResponse) {
        throw new Error("API request failed");
      }

      const draftdata = apiResponse.data;
      const finalsavedata = saveapiResponse.data;
      const recordData = draftdata || finalsavedata;

      setIsProcessing(false);

      if (onGoToSubmit) {
        if (recordData) {
          onGoToSubmit(trip_id, trip_data, draftdata, finalsavedata);
        } else {
          onGoToSubmit(trip_id, trip_data);
        }
      }

      await fetchTripData();
    } catch (error) {
      setIsProcessing(false);
      alert("Some error occurred while navigating to the Add Expense page.");
      console.error("Error calling API:", error);
    }
  };

  useEffect(() => {
    if (backSignal !== undefined || isLoading) {
      fetchTripData();
    }
  }, [backSignal, isLoading]);

  return {
    trips,
    handleNavigate,
    isProcessing,
    handleGoToSubmit,
    fetchTripData, 
  };
};
