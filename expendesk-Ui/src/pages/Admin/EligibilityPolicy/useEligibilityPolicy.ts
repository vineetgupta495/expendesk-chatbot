import { useState, useEffect, useRef, useCallback } from "react";
import { DisplayExpenseData } from "./useExpenseColumns";
import { fetchExpenseType, fetchRule, fetchRuleValues } from "./eligibilityService";
import { saveExpense } from "./expenseHelpers";
import { DownloadEligibilityTemplate } from "../../../server/api/postEligibilityExceldownload";

import * as XLSX from "xlsx";
import { PostEligibilityBulkUpload } from "../../../server/api/postEligibilityBulkUpload";
import { GetGradeDesignation } from "../../../server/api/getGradeDesignation";
import { GetAllTiers } from "../../../server/api/getAllTiers";
interface ExpenseData {
  expenseType: { label: string; value: string } | null;
  maxAmount: string | number;
  validFrom: Date | null;
  validTo: Date | null;
  categories: { category: string; value: string }[];
}

interface Factor {
  factor_id: number;
  factor_name: string;
  values: { value_id: number; description: string }[];
}

interface ExpenseType {
  expense_type_id: number;
  expense_type: string;
}

export const useEligibilityPolicy = () => {
  const [expenseTypes, setExpenseTypes] = useState<DisplayExpenseData[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [expenseTypeOptions, setExpenseTypeOptions] = useState<{ label: string; value: string }[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<{ label: string; value: string }[]>([]);
  const [valueOptions, setValueOptions] = useState<Record<string, { label: string; value: string }[]>>({});
  const [factors, setFactors] = useState<Factor[]>([]);
  const [expenseTypesMaster, setExpenseTypesMaster] = useState<ExpenseType[]>([]);
  const [gradeOptions, setGradeOptions] = useState<{ label: string; value: string }[]>([]);
  const [tierOptions, setTierOptions] = useState<{ label: string; value: string }[]>([]);
  const [alert, setAlert] = useState<{ open: boolean; type: 'success' | 'error'; message: string }>({
    open: false,
    type: 'success',
    message: '',
  });
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  const fyStartYear = currentMonth <= 3 ? currentYear - 1 : currentYear;
  const fyEndYear = fyStartYear + 1;

  const defaultValidFrom = new Date(fyStartYear, 3, 1);
  const defaultValidTo = new Date(fyEndYear, 2, 31);     
  const initialExpenseData: ExpenseData = {
    expenseType: null,
    maxAmount: "",
    validFrom: defaultValidFrom, 
    validTo: defaultValidTo,      
    categories: [{ category: "", value: "" }],
  };

  const [currentExpenseData, setCurrentExpenseData] = useState<ExpenseData>(initialExpenseData);

  const hasFetched = useRef(false);
  const hasLoadedFormData = useRef(false);

  const handleAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ open: true, type, message });
  };

  // Initial load - fetch only rules
  // useEffect(() => {
  //   if (hasFetched.current) return;
  //   hasFetched.current = true;
  //   fetchRule(setExpenseTypes, setLoading);
  // }, []);
useEffect(() => {
  if (hasFetched.current) return;
  hasFetched.current = true;

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [gradesRes, tiersRes] = await Promise.all([
        fetchRule(setExpenseTypes, setLoading),  // grid data
        GetGradeDesignation(),                    // needed for grid display
        GetAllTiers(),                            // needed for grid display
      ]).then(([, g, t]) => [g, t]);             // skip fetchRule's return value

      const mappedGrades = (gradesRes?.data ?? []).map((g: any) => ({
        label: g.grade_description,
        value: String(g.grade_id),
      }));

      const mappedTiers = (tiersRes?.data ?? []).map((t: any) => ({
        label: t.tier,   // ✅ adjust to your tiers API response key
        value: String(t.tier_id), // ✅ adjust to your tiers API response key
      }));

      setGradeOptions(mappedGrades);
      setTierOptions(mappedTiers);

    } catch (err) {
      console.error("Failed to load initial data", err);
    } finally {
      setLoading(false);
    }
  };

  loadInitialData();
}, []);
  // Lazy load form data when dialog opens
  const loadFormData = async () => {
    if (hasLoadedFormData.current) return;
    setLoading(true);
    try {
      await Promise.all([
        fetchExpenseType(setExpenseTypesMaster, setExpenseTypeOptions),
        fetchRuleValues(setFactors, setCategoryOptions, setValueOptions, setLoading),
        // GetGradeDesignation(),
        // GetAllTiers(),
      ]);
        // Map grade response → { label, value }
    // Adjust keys based on your actual API response shape
    // const mappedGrades = (gradesRes?.data ?? []).map((g: any) => ({
    //   label: g.description ,
    //   value: String(g.grade_id),
    // }));

    // Map tier response → { label, value }
    // const mappedTiers = (tiersRes?.data ?? []).map((t: any) => ({
    //   label: t.tier,
    //   value: String(t.tier_id),
    // }));

    // setGradeOptions(mappedGrades);
    // setTierOptions(mappedTiers);
      hasLoadedFormData.current = true;
    } catch (error) {
      console.error("Error loading form data:", error);
    } finally {
      setLoading(false);
    }
  };
  const downloadEligibilityTemplate = useCallback(async () => {
    try {
      const blob = await DownloadEligibilityTemplate();

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "eligibility_template.xlsx");
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
    }
  }, [handleAlert]);
  // ── Date helper: handles both Excel serial numbers and yyyy-MM-dd strings ──
const parseExcelDate = (value: any): string | null => {
  if (!value) return null;

  // Already a string in yyyy-MM-dd format
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  // Excel serial number (number or numeric string)
  const serial = Number(value);
  if (!isNaN(serial) && serial > 0) {
    // Excel epoch: Dec 30, 1899
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + serial * 86400000);
    const yyyy = date.getFullYear();
    const mm   = String(date.getMonth() + 1).padStart(2, "0");
    const dd   = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  return null; // unparseable
};
const bulkUploadEligibility = useCallback(
  async (file: File) => {
    if (!file) return;

    try {
      setLoading(true);

      // ── STEP 1: Read Excel file ────────────────────────────────────────
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);

      const sheet =
        workbook.Sheets["EligibilityRules"] ??
        workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet);

      // ── STEP 2: Check blank excel ──────────────────────────────────────
      if (rows.length === 0) {
        handleAlert("error", "Excel file is empty. Please add data and re-upload.");
        return;
      }

        // ── STEP 3: Validate required fields row by row ────────────────────
        const requiredFields = [
          { key: "Expense Type *", label: "Expense Type" },
          { key: "Max Amount *",   label: "Max Amount"   },
          { key: "Valid From *",   label: "Valid From"   },
          { key: "Valid To *",     label: "Valid To"     },
          { key: "Grade *",        label: "Grade"        }, // ← was "Category *"
          { key: "Tier *",         label: "Tier"         }, // ← was "Value *"
        ];

        const requiredErrors: string[] = [];
        rows.forEach((r: any, index: number) => {
          const rowNumber = index + 2;
          const missingFields = requiredFields
            .filter(({ key }) => !r[key] || r[key].toString().trim() === "")
            .map(({ label }) => label);

          if (missingFields.length > 0) {
            requiredErrors.push(
              `• Row ${rowNumber}: Missing — ${missingFields.join(", ")}`
            );
          }
        });

        if (requiredErrors.length > 0) {
          handleAlert("error", `Required fields missing:\n${requiredErrors.join("\n")}`);
          return;
        }
 // ── STEP 4: Parse and validate dates ──────────────────────────────
        const dateErrors: string[] = [];
        const dateRangeErrors: string[] = [];

        rows.forEach((r: any, index: number) => {
          const rowNumber = index + 2;

          const validFrom = parseExcelDate(r["Valid From *"]);
          const validTo   = parseExcelDate(r["Valid To *"]);

          // Write parsed values back so backend call uses correct format
          r["Valid From *"] = validFrom;
          r["Valid To *"]   = validTo;

          if (!validFrom) {
            dateErrors.push(`• Row ${rowNumber}: Valid From is invalid or unrecognized`);
          }
          if (!validTo) {
            dateErrors.push(`• Row ${rowNumber}: Valid To is invalid or unrecognized`);
          }

          if (validFrom && validTo && new Date(validTo) < new Date(validFrom)) {
            dateRangeErrors.push(
              `• Row ${rowNumber}: Valid To (${validTo}) cannot be before Valid From (${validFrom})`
            );
          }
        });

        if (dateErrors.length > 0) {
          handleAlert("error", `Invalid dates:\n${dateErrors.join("\n")}`);
          return;
        }

        if (dateRangeErrors.length > 0) {
          handleAlert("error", `Date range errors:\n${dateRangeErrors.join("\n")}`);
          return;
        }

        // ── STEP 5: Validate Max Amount is a number ────────────────────────
        const amountErrors: string[] = [];

        rows.forEach((r: any, index: number) => {
          const rowNumber = index + 2;
          const maxAmount = r["Max Amount *"];
          if (maxAmount !== undefined && isNaN(Number(maxAmount))) {
            amountErrors.push(`• Row ${rowNumber}: Max Amount must be a number, got "${maxAmount}"`);
          }
        });

        if (amountErrors.length > 0) {
          handleAlert("error", `Invalid Max Amount:\n${amountErrors.join("\n")}`);
          return;
        }

        // ── STEP 6: Guard — Grade and Tier cannot BOTH be "ALL" ───────────
        const allAllErrors: string[] = [];

        rows.forEach((r: any, index: number) => {
          const rowNumber = index + 2;
          const grade = r["Grade *"]?.toString().trim().toUpperCase();
          const tier  = r["Tier *"]?.toString().trim().toUpperCase();

          if (grade === "ALL" && tier === "ALL") {
            allAllErrors.push(
              `• Row ${rowNumber}: Grade and Tier cannot both be "ALL"`
            );
          }
        });

        if (allAllErrors.length > 0) {
          handleAlert("error", `Validation errors:\n${allAllErrors.join("\n")}`);
          return;
        }

        // ── STEP 7: Call backend ───────────────────────────────────────────
        const response = await PostEligibilityBulkUpload(file);
        console.log('bulk eligibility response : ', response);

        if (Array.isArray(response?.data)) {
          const failedRows = response.data.filter((r: any) => !r.success);

          if (failedRows.length > 0) {
            const errorMessages = failedRows
              .map(
                (r: any) =>
                  `Row ${r.row_number} (${r.rule_code ?? "N/A"}): ${r.message}`
              )
              .join("\n");
            handleAlert("error", `Upload failed:\n${errorMessages}`);
            return;
          }

          handleAlert("success", `${response.data.length} rule(s) uploaded successfully`);
          fetchRule(setExpenseTypes, setLoading);
        }
      } catch (error) {
        console.error("Bulk eligibility upload failed:", error);
        handleAlert("error", "Something went wrong during upload");
      } finally {
        setLoading(false);
      }
    },
    [handleAlert]
  );
  // const bulkUploadEligibility = useCallback(
  //   async (file: File) => {
  //     if (!file) return;

  //   //   try {
  //   //     employeeState.setLoading(true);

  //   //     // ✅ STEP 1: Read Excel file
  //   //     const data = await file.arrayBuffer();
  //   //     const workbook = XLSX.read(data);

  //   //     // ✅ Use EmployeeData sheet, not first sheet (_RefData is first)
  //   //     const sheet =
  //   //       workbook.Sheets["EmployeeData"] ??
  //   //       workbook.Sheets[workbook.SheetNames[0]];
  //   //     const rows: any[] = XLSX.utils.sheet_to_json(sheet);

  //   //     // ✅ STEP 2: Check blank excel
  //   //     if (rows.length === 0) {
  //   //       handleAlert(
  //   //         "error",
  //   //         "Excel file is empty. Please add data and re-upload.",
  //   //       );
  //   //       return;
  //   //     }

  //   //     // ✅ STEP 2.1: Check required fields row by row
  //   //     const requiredFields = [
  //   //       { key: "Employee Name *", label: "Employee Name" },
  //   //       { key: "Employee Code *", label: "Employee Code" },
  //   //       { key: "Email Id *", label: "Email Id" },
  //   //       { key: "Grade *", label: "Grade" },
  //   //       { key: "Designation *", label: "Designation" },
  //   //       { key: "Department *", label: "Department" },
  //   //       { key: "Role 1 *", label: "Role 1" },
  //   //     ];

  //   //     const requiredErrors: string[] = [];

  //   //     rows.forEach((r: any, index: number) => {
  //   //       const rowNumber = index + 2; // +2 for header
  //   //       const missingFields = requiredFields
  //   //         .filter(({ key }) => !r[key] || r[key].toString().trim() === "")
  //   //         .map(({ label }) => label);

  //   //       if (missingFields.length > 0) {
  //   //         requiredErrors.push(
  //   //           `• Row ${rowNumber}: Missing — ${missingFields.join(", ")}`,
  //   //         );
  //   //       }
  //   //     });

  //   //     if (requiredErrors.length > 0) {
  //   //       handleAlert(
  //   //         "error",
  //   //         `Required fields missing:\n${requiredErrors.join("\n")}`,
  //   //       );
  //   //       return;
  //   //     }

  //   //     // ✅ STEP 2.2: Validate email format
  //   //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   //     const invalidEmails: string[] = [];

  //   //     rows.forEach((r: any, index: number) => {
  //   //       const rowNumber = index + 2;
  //   //       const email = (r["Email Id *"] ?? r["Email Id"] ?? "")
  //   //         .toString()
  //   //         .trim();

  //   //       if (email && !emailRegex.test(email)) {
  //   //         invalidEmails.push(`• Row ${rowNumber}: Invalid email "${email}"`);
  //   //       }
  //   //     });

  //   //     if (invalidEmails.length > 0) {
  //   //       handleAlert(
  //   //         "error",
  //   //         `Invalid email format:\n${invalidEmails.join("\n")}`,
  //   //       );
  //   //       return;
  //   //     }

  //   //     // ✅ STEP 3: Extract emails with row numbers (row 2 = index 0 + 2 for header)
  //   //     const emailEntries = rows.map((r: any, index: number) => ({
  //   //       rowNumber: index + 2, // +2 because row 1 is header
  //   //       email: (r["Email Id *"] ?? r["Email Id"] ?? "")
  //   //         .toString()
  //   //         .toLowerCase()
  //   //         .trim(),
  //   //       employeeCode: (r["Employee Code *"] ?? r["Employee Code"] ?? "")
  //   //         .toString()
  //   //         .trim(),
  //   //     }));

  //   //     // ✅ STEP 4: Check duplicate emails
  //   //     const emailMap = new Map<string, number[]>();
  //   //     emailEntries.forEach(({ email, rowNumber }) => {
  //   //       if (!email) return;
  //   //       if (!emailMap.has(email)) emailMap.set(email, []);
  //   //       emailMap.get(email)!.push(rowNumber);
  //   //     });

  //   //     const duplicateEmails = [...emailMap.entries()].filter(
  //   //       ([_, rows]) => rows.length > 1,
  //   //     );

  //   //     if (duplicateEmails.length > 0) {
  //   //       const errorMsg = duplicateEmails
  //   //         .map(
  //   //           ([email, rowNums]) =>
  //   //             `• "${email}" found in rows: ${rowNums.join(", ")}`,
  //   //         )
  //   //         .join("\n");
  //   //       handleAlert("error", `Duplicate emails found:\n${errorMsg}`);
  //   //       return;
  //   //     }

  //   //     // ✅ STEP 5: Check duplicate employee codes
  //   //     const codeMap = new Map<string, number[]>();
  //   //     emailEntries.forEach(({ employeeCode, rowNumber }) => {
  //   //       if (!employeeCode) return;
  //   //       if (!codeMap.has(employeeCode)) codeMap.set(employeeCode, []);
  //   //       codeMap.get(employeeCode)!.push(rowNumber);
  //   //     });

  //   //     const duplicateCodes = [...codeMap.entries()].filter(
  //   //       ([_, rows]) => rows.length > 1,
  //   //     );

  //   //     if (duplicateCodes.length > 0) {
  //   //       const errorMsg = duplicateCodes
  //   //         .map(
  //   //           ([code, rowNums]) =>
  //   //             `• "${code}" found in rows: ${rowNums.join(", ")}`,
  //   //         )
  //   //         .join("\n");
  //   //       handleAlert("error", `Duplicate Employee Codes found:\n${errorMsg}`);
  //   //       return;
  //   //     }
  //   //     // ✅ STEP 5: Call backend
  //   //     const response = await PostBulkUpload(file);
  //   //     console.log("Raw upload response:", response);
  //   //     // 🔥 If backend returns array
  //   //     if (Array.isArray(response?.data)) {
  //   //       const failedRows = response?.data?.filter((r: any) => !r.success);
  //   //       console.log("Bulk upload response:", failedRows);
  //   //       // if (failedRows.length > 0) {

  //   //       //     const errorMessages = failedRows.map(
  //   //       //         (r: any) => `Row ${r.row_number}: ${r.message}`
  //   //       //     );
  //   //       //     setUploadError(errorMessages);
  //   //       //     handleAlert("error", errorMessages.join("\n"));
  //   //       //     return;
  //   //       // }
  //   //       if (failedRows.length > 0) {
  //   //         const errorMessages = failedRows
  //   //           .map(
  //   //             (r: any) =>
  //   //               `Row ${r.row_number} (${r.employee_code ?? "N/A"}): ${r.message}`,
  //   //           )
  //   //           .join("\n");
  //   //         console.log("Upload errors:", errorMessages);
  //   //         handleAlert("error", `Upload failed:\n${errorMessages}`);
  //   //         return;
  //   //       }
  //   //       handleAlert("success", "Employees uploaded successfully");
  //   //       await refreshEmployeeData();
  //   //     }
  //   //   } catch (error) {
  //   //     console.error("Bulk upload failed:", error);
  //   //     handleAlert("error", "Something went wrong during upload");
  //   //   } finally {
  //   //     employeeState.setLoading(false);
  //   //   }
  //   // },
  //   // [employeeState, handleAlert, refreshEmployeeData],
  //   },[]
  // );
  const handleAddExpenseType = async () => {
    await loadFormData();
    setEditIndex(null);
    setCurrentExpenseData(initialExpenseData);
    setDialogOpen(true);
  };

  const handleEditExpenseType = async (index: number, expense: DisplayExpenseData) => {
    setEditIndex(index);
    await loadFormData();

    const mappedCategories =
      expense.categories && expense.categories.length > 0
        ? expense.categories.map((c) => ({
          category: c.category,
          value: c.value,
        }))
        : [{ category: "", value: "" }];

    setExpenseTypeOptions((currentOptions) => {
      const matchedType = currentOptions.find((opt) => opt.value === expense.expenseType);

      setCurrentExpenseData({
        expenseType: matchedType || null,
        maxAmount: expense.maxAmount,
        validFrom: expense.validFrom ? new Date(expense.validFrom) : null,
        validTo: expense.validTo ? new Date(expense.validTo) : null,
        categories: mappedCategories,
      });

      return currentOptions;
    });

    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditIndex(null);
    setCurrentExpenseData(initialExpenseData);
  };

  const handleSaveExpense = async () => {
    const success = await saveExpense(
      currentExpenseData,
      editIndex,
      expenseTypes,
      setExpenseTypes,
      factors,
      expenseTypesMaster,
      handleCloseDialog,
      handleAlert
    );

    if (success) {
      fetchRule(setExpenseTypes, setLoading);
    }
  };

  const handleFormDataChange = (data: ExpenseData) => {
    setCurrentExpenseData(data);
  };

  return {
    expenseTypes,
    dialogOpen,
    editIndex,
    loading,
    expenseTypeOptions,
    categoryOptions,
    valueOptions,
    gradeOptions,   // ✅ add
    tierOptions,    // ✅ add
    alert,
    currentExpenseData,
downloadEligibilityTemplate,
bulkUploadEligibility,
    handleAddExpenseType,
    handleEditExpenseType,
    handleCloseDialog,
    handleSaveExpense,
    handleFormDataChange,
    setAlert,
  };
};
