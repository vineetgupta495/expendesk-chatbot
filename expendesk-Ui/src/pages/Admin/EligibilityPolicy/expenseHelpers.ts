
import { format } from "date-fns";
import { DisplayExpenseData } from "./useExpenseColumns";
import { buildSavePayload, ExpenseType, Factor } from "../../../components/utis/payloadBuilder";
import { PostCreateRules } from "../../../server/api/postCreateRules";


interface ExpenseData {
    expenseType: { label: string; value: string } | null;
    maxAmount: string | number;
    validFrom: Date | null;
    validTo: Date | null;
    categories: { category: string; value: string }[];
}
type SavePayload = ReturnType<typeof buildSavePayload> & {
    rule_id?: number | null;
};
export const saveExpense = async (
    currentExpenseData: ExpenseData,
    editIndex: number | null,
    expenseTypes: DisplayExpenseData[],
    setExpenseTypes: React.Dispatch<React.SetStateAction<DisplayExpenseData[]>>,
    factors: Factor[],
    expenseTypesMaster: ExpenseType[],
    onClose: () => void,
    handleAlert: (type: "success" | "error", message: string) => void
): Promise<boolean> => {
    if (!currentExpenseData.expenseType?.value.trim()) return false;

    // ── Step 1: Find Grade, Tier, Department factors ──────────────────────────
    const gradeFactor      = factors.find((f) => f.factor_name.toLowerCase() === "grade");
    const tierFactor       = factors.find((f) => f.factor_name.toLowerCase() === "tier");
    const departmentFactor = factors.find((f) => f.factor_name.toLowerCase() === "department");

    // ── Step 2: Check what user already selected ──────────────────────────────
    const selectedCategoryIds = currentExpenseData.categories
        .filter((c) => c.category !== "")
        .map((c) => c.category);

    const hasGrade      = gradeFactor      ? selectedCategoryIds.includes(gradeFactor.factor_id.toString())      : false;
    const hasTier       = tierFactor       ? selectedCategoryIds.includes(tierFactor.factor_id.toString())       : false;
    const hasDepartment = departmentFactor ? selectedCategoryIds.includes(departmentFactor.factor_id.toString()) : false;

    // ── Step 3: Start with user's non-empty selections ────────────────────────
    const enrichedCategories = [
        ...currentExpenseData.categories.filter((c) => c.category !== ""),
    ];

    // ── Step 4: Auto-inject missing factors as ALL (value = "") ───────────────
    if (gradeFactor && !hasGrade) {
        enrichedCategories.push({
            category: gradeFactor.factor_id.toString(),
            value: "", // "" → -1 → ALL in payloadBuilder
        });
    }

    if (tierFactor && !hasTier) {
        enrichedCategories.push({
            category: tierFactor.factor_id.toString(),
            value: "",
        });
    }

    if (departmentFactor && !hasDepartment) {
        enrichedCategories.push({
            category: departmentFactor.factor_id.toString(),
            value: "",
        });
    }

    // ── Step 5: Build enriched expense data ───────────────────────────────────
    const enrichedExpenseData = {
        ...currentExpenseData,
        categories: enrichedCategories,
    };

    // ── Step 6: Build savedExpense with enriched categories ───────────────────
    let savedExpense: DisplayExpenseData;

    if (editIndex !== null) {
        savedExpense = {
            id: expenseTypes[editIndex].id,
            expenseType: enrichedExpenseData.expenseType!.value,
            maxAmount: enrichedExpenseData.maxAmount.toString(),
            validFrom: enrichedExpenseData.validFrom
                ? format(enrichedExpenseData.validFrom, "yyyy-MM-dd")
                : null,
            validTo: enrichedExpenseData.validTo
                ? format(enrichedExpenseData.validTo, "yyyy-MM-dd")
                : null,
            categories: enrichedExpenseData.categories,
            _index: editIndex,
        };

        setExpenseTypes((prev) => {
            const updated = [...prev];
            updated[editIndex] = savedExpense;
            return updated;
        });
    } else {
        const newIndex = expenseTypes.length;
        savedExpense = {
            id: `expense_${Date.now()}_${newIndex}`,
            expenseType: enrichedExpenseData.expenseType!.value,
            maxAmount: enrichedExpenseData.maxAmount.toString(),
            validFrom: enrichedExpenseData.validFrom
                ? format(enrichedExpenseData.validFrom, "yyyy-MM-dd")
                : null,
            validTo: enrichedExpenseData.validTo
                ? format(enrichedExpenseData.validTo, "yyyy-MM-dd")
                : null,
            categories: enrichedExpenseData.categories,
            _index: newIndex,
        };

        setExpenseTypes((prev) => [...prev, savedExpense]);
    }

    // ── Step 7: Build and send payload ────────────────────────────────────────
    const basePayload = buildSavePayload(savedExpense, factors, expenseTypesMaster);

    const payload: SavePayload = {
        ...basePayload,
        rule_id: editIndex !== null ? Number(savedExpense.id) : null,
    };
// const payload: SavePayload = {
//     ...basePayload,
//     rule_id: editIndex !== null ? Number(expenseTypes[editIndex].rule_id) ?? null : null, // ✅
// };
    console.log("Payload ready for API:", payload);

    try {
        const response = await PostCreateRules(payload);
        console.log("API response:", response);
        handleAlert(
            "success",
            editIndex !== null
                ? "Expense updated successfully!"
                : "Expense saved successfully!"
        );
        onClose();
        return true;
    } catch (error) {
        console.error("Error saving rule:", error);
        handleAlert("error", "Failed to save expense. Please try again.");
        return false;
    }
}

