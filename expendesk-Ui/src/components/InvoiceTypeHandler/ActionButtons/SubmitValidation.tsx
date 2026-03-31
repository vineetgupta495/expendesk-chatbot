
//====================================================//

import { VoucherExtractedData } from "../../../intefaces/InvoiceTypeInterface";
import { DateRangeConfig } from "../../../intefaces/DateRangeInterface";

function formatDateToDDMMYYYY(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

const validateDate = (dateStr: string, dateRangeConfig: DateRangeConfig): { isValid: boolean; errorMessage?: string } => {

  try {
    if (!dateStr) {
      return { isValid: false, errorMessage: "Date is missing" };
    }

    // Parse date from yyyy-mm-dd format
    const dateParts = dateStr.split('-');
    if (dateParts.length !== 3) {
      return { isValid: false, errorMessage: "Invalid date format. Please use YYYY-MM-DD format." };
    }

    // Create date as [year, month(0-indexed), day]
    const year = Number.parseInt(dateParts[0], 10);
    const month = Number.parseInt(dateParts[1], 10) - 1; 
    const day = Number.parseInt(dateParts[2], 10);

    const parsedDate = new Date(year, month, day);

    if (Number.isNaN(parsedDate.getTime())) {
      return { isValid: false, errorMessage: "Invalid date format. Please use YYYY-MM-DD format." };
    }

    // Convert dateRangeConfig dates to Date objects for comparison
    const minDate = new Date(dateRangeConfig.minDate);
    const maxDate = new Date(dateRangeConfig.maxDate);

    // Set time to start of day for fair comparison
    const parsedDateStartOfDay = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate());
    const minDateStartOfDay = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
    const maxDateStartOfDay = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate());

    if (parsedDateStartOfDay < minDateStartOfDay || parsedDateStartOfDay > maxDateStartOfDay) {
      return { isValid: false, errorMessage: dateRangeConfig.errorMessage };
    }

    return { isValid: true };

   } catch (error) {
    console.error("validateDate failed:", error);
    return {
      isValid: false,
      errorMessage: "Unexpected error while validating date",
    };
  }
  // catch (error) {
  //   return { isValid: false, errorMessage: "Invalid date format. Please use YYYY-MM-DD format." };
  // }
};
// --------------------
// Validation Helpers
// --------------------

const validateRequiredDate = (
  date: string | null | undefined,
  fieldName: string,
  config: DateRangeConfig,
  issues: string[]
) => {
  if (!date) {
    issues.push(`${fieldName} is missing`);
    return;
  }

  const validation = validateDate(date, config);
  if (!validation.isValid && validation.errorMessage) {
    issues.push(validation.errorMessage.replace("date", fieldName));
  }
};

const validateAmounts = (
  item: VoucherExtractedData,
  issues: string[]
) => {
  if (
    item.total_amount == null ||
    item.claimed_amount == null ||
    item.total_amount === "" ||
    item.claimed_amount === ""
  ) {
    issues.push("Amount or claimed amount is missing");
    return;
  }

  if (
    Number(item.total_amount) < 0 ||
    Number(item.claimed_amount) < 0
  ) {
    issues.push("Amount or claimed amount cannot be negative");
  }
};

const validateServiceBreakage = (
  item: VoucherExtractedData,
  issues: string[]
) => {
   if (!item.check_in_date || !item.check_out_date) return;
   
  const activeItems =
    item.service_breakage?.filter(
      s => s.is_deleted === "N" || s.is_deleted === null
    ) || [];

  if (activeItems.length === 0) {
    issues.push(
      "No Line items found. Please add at least one voucher item."
    );
    return;
  }

  const checkInDate = new Date(item.check_in_date!);
  const checkOutDate = new Date(item.check_out_date!);

  activeItems.forEach((service, index) => {
    const prefix = `Voucher item #${index + 1}:`;

    if (!service.bill_type) {
      issues.push(`${prefix} Bill type is missing`);
    }

    if (!service.description) {
      issues.push(`${prefix} Description is missing`);
    }

   if (service.amount) {
  if (Number(service.amount) <= 0) {
    issues.push(`${prefix} Amount must be greater than zero`);
  }
} else {
  issues.push(`${prefix} Amount is missing`);
}

if (service.item_date) {
  const itemDate = new Date(service.item_date);

  if (itemDate < checkInDate || itemDate > checkOutDate) {
    issues.push(
      `${prefix} Date must be between Check-in ${formatDateToDDMMYYYY(
        checkInDate
      )} and Check-out ${formatDateToDDMMYYYY(checkOutDate)}`
    );
  }
} else {
  issues.push(`${prefix} Date is missing`);
}
  });
};

// --------------------
// Main Validator
// --------------------

export const validateVoucherItem = (
  item: VoucherExtractedData,
  index: number,
  DateRangeConfig: DateRangeConfig
) => {
  const issues: string[] = [];
  const voucherNumber = index + 1;

  // Invoice Date
  validateRequiredDate(
    item.invoice_date,
    "Invoice date",
    DateRangeConfig,
    issues
  );

  // Expense Type
  if (!item.expense_type_id) {
    issues.push("Expense type is missing");
  }

  // Hotel-specific checks
  if (item.expense_type_id === 1) {
    validateRequiredDate(
      item.check_in_date,
      "Check-in date",
      DateRangeConfig,
      issues
    );

    validateRequiredDate(
      item.check_out_date,
      "Check-out date",
      DateRangeConfig,
      issues
    );

    validateServiceBreakage(item, issues);
  }

  // Amounts
  validateAmounts(item, issues);

  return {
    isValid: issues.length === 0,
    issues,
    voucherNumber,
  };
};

// export const validateVoucherItem = (item: VoucherExtractedData, index: number, DateRangeConfig: DateRangeConfig) => {

//   const issues = [];
//   const voucherNumber = index + 1;


//   // Check invoice date
//   if (!item.invoice_date) {
//     issues.push("Invoice date is missing");
//   } else {
//     const dateValidation = validateDate(item.invoice_date, DateRangeConfig);
//     if (!dateValidation.isValid && dateValidation.errorMessage) {
//       issues.push(dateValidation.errorMessage);
//     }
//   }

//   if (item.expense_type_id === 1) {
//     // Check check-in date
//     if (item.check_in_date == null) {
//       issues.push("Check-in date is missing");
//     } else {
//       const dateValidation = validateDate(item.check_in_date, DateRangeConfig);
//       if (!dateValidation.isValid && dateValidation.errorMessage) {
//         issues.push(dateValidation.errorMessage.replace("date", "check-in date"));
//       }
//     }

//     // Check check-out date
//     if (item.check_out_date == null) {
//       issues.push("Check-out date is missing");
//     } else {
//       const dateValidation = validateDate(item.check_out_date, DateRangeConfig);
//       if (!dateValidation.isValid && dateValidation.errorMessage) {
//         issues.push(dateValidation.errorMessage.replace("date", "check-out date"));
//       }
//     }
//   }


//   // Check expense type
//   if (!item.expense_type_id) {
//     issues.push("Expense type is missing");
//   }

//   // Check amounts
//   if (item.total_amount == null || item.claimed_amount == null || item.total_amount === "" || item.claimed_amount === "") {

//     issues.push("Amount or claimed amount is missing");
//   }

//   if (Number(item.total_amount) < 0 || Number(item.claimed_amount) < 0) {

//     issues.push("Amount or claimed amount cannot be negative");
//   }


//   if (item.expense_type_id === 1) {

//     const activeServiceItems = item.service_breakage?.filter(service => service.is_deleted === "N" || service.is_deleted === null) || [];

//     // Track service breakage issues separately
//     if (activeServiceItems.length > 0) {
//       const serviceBreakageIssues: string[] = [];
//       activeServiceItems.forEach((service, serviceIndex) => {
//         if (!service.bill_type) {
//           serviceBreakageIssues.push(`Service item #${serviceIndex + 1}: Bill type is missing`);
//         }
//         if (!service.description) {
//           serviceBreakageIssues.push(`Service item #${serviceIndex + 1}: Description is missing`);
//         }
//         if (!service.amount) {
//           serviceBreakageIssues.push(`Service item #${serviceIndex + 1}: Amount is missing`);
//         } else if (Number(service.amount) <= 0) {
//           serviceBreakageIssues.push(`Service item #${serviceIndex + 1}: Amount must be greater than zero`);
//         }

//         if (!service.item_date) {
//           serviceBreakageIssues.push(`Service item #${serviceIndex + 1}: Date is missing`);
//         } else {
//           const itemDate = new Date(service.item_date);
//           const checkInDate = new Date(item.check_in_date);
//           const checkOutDate = new Date(item.check_out_date);

//           if (itemDate < checkInDate || itemDate > checkOutDate) {
//             serviceBreakageIssues.push(
//               `Service item #${serviceIndex + 1}: Date must be between Check-in ${formatDateToDDMMYYYY(checkInDate)} and Check-out ${formatDateToDDMMYYYY(checkOutDate)}`
//             );
//           }
//         }
//       });

//       if (serviceBreakageIssues.length > 0) {
//         issues.push(...serviceBreakageIssues);
//       }
//     } else {
//       issues.push("No service breakdown items found. Please add at least one service item.");
//     }
//   }

//   return {
//     isValid: issues.length === 0,
//     issues,
//     voucherNumber,
//   };
// };