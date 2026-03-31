import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../../../intefaces/DateRangeInterface";
import { validateVoucherItem } from "../SubmitValidation";

export const useVoucherValidation = (currentData: VoucherExtractedData[], DateRangeConfig: DateRangeConfig) => {
  // Function to validate all vouchers and collect errors
  const validateAllVouchers = () => {
    const errors = [];
    
    for (let index = 0; index < currentData.length; index++) {
      const item = currentData[index];
      const { isValid, issues, voucherNumber } = validateVoucherItem(item, index, DateRangeConfig);
      
      if (!isValid) {
        errors.push({ voucherNumber, issues });
      }
    }
    
    return errors;
  };


  const checkValidation = () => {
    let allIssues = [];
    let isValid = true;
    

    for (let index = 0; index < currentData.length; index++) {
      const result = validateVoucherItem(currentData[index], index, DateRangeConfig);
      if (!result.isValid) {
        isValid = false;
        allIssues.push(`Voucher ${result.voucherNumber}: ${result.issues.join(', ')}`);
      }
    }
    
    return { isValid, issues: allIssues };
  };

  return {
    validateAllVouchers,
    checkValidation
  };
};