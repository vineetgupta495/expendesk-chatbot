// DirectSaveHandler.tsx
import React, { useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { VoucherSaveService } from "../service/VoucherSaveService";
import { EligibilityItem } from "../../../../intefaces/EligibilityItem";
import { TripData } from "../../../../intefaces/TripDataInterface";
interface DirectSaveHandlerProps {
  currentData: VoucherExtractedData[];
  onAlert: (type: "success" | "error", message: string) => void;
  onComplete?: () => void;
  data: EligibilityItem[];
  overallRemarks?: string; // Optional user inputted field
  tripData?: TripData;
}

const DirectSaveHandler: React.FC<DirectSaveHandlerProps> = ({
  currentData,
  onAlert,
  onComplete,
  data,
  overallRemarks,
  tripData
}) => {
  const navigate = useNavigate();
  const hasRun = useRef(false);



  const handleDirectSave = async () => {
    const voucherService = new VoucherSaveService(onAlert);
    const consolidationList = data.map(item => ({
      consolidation_date: item.consolidation_date,
      expense_type_id: item.expense_type_id,
      remarks: item.remarks || '', // user inputted field
    }));

    // Prepare the payload with both lsits
    const savepayload = {
      voucher_list: currentData,
      consolidation_list: consolidationList,
      trip_remarks: overallRemarks || '', // user inputted field
      is_trip: tripData ? 'Y' : 'N',
    };

    const success = await voucherService.saveVouchers(savepayload);

    if (success) {
      onComplete?.();
      const savedCount = currentData.length;
      if (savedCount == 1) {
        onAlert('success', `Voucher saved successfully!`);
      }
      else {
        onAlert('success', `All ${savedCount} Vouchers saved successfully!`);
      }
      setTimeout(() => {
        navigate('/dashboard/expense/progress');
      }, 1500);
    }
  };

  useEffect(() => {
    if (hasRun.current || currentData.length === 0) return;
    hasRun.current = true;


    handleDirectSave();
  }, [currentData]);

  return null;
};

export default DirectSaveHandler;


