import { DisplayExpenseData } from "../../pages/Admin/EligibilityPolicy/useExpenseColumns";

export interface Factor {
  factor_id: number;
  factor_name: string;
  values: {
    value_id: number;
    description: string;
    factor_id?: number;
    value_name?: string;
    is_active?: boolean;
  }[];
}


export interface ExpenseType {
  expense_type_id: number;
  expense_type: string;
}

export const generateRuleCode = (
  expense: DisplayExpenseData,
  factors: Factor[],
  expenseTypes: ExpenseType[]
) => {
  const parts: string[] = [];

  expense.categories.forEach((c) => {
    const factor = factors.find((f) => f.factor_id === Number(c.category));
    // ✅ Treat empty string OR -1 as ALL
    const valueId = c.value === "" || c.value === "-1" ? -1 : Number(c.value);

    if (valueId  === -1) {
      parts.push("All");
    } else {
      const value = factor?.values.find((v) => v.value_id === valueId);
      if (value) {
        parts.push(value.value_name || "");
      }
    }
  });

  const expType = expenseTypes.find(
    (et) => et.expense_type_id === Number(expense.expenseType)
  );
  if (expType) {
    parts.push(expType.expense_type);
  }

  return parts.join("-");
};

export const buildSavePayload = (
  expense: DisplayExpenseData,
  factors: Factor[],
  expenseTypes: ExpenseType[]
) => {
  return {
    expense_type_id: Number(expense.expenseType),
    valid_from: expense.validFrom,
    valid_to: expense.validTo,
    max_amount: Number(expense.maxAmount),
    rule_code: generateRuleCode(expense, factors, expenseTypes),
    factor_values: expense.categories
      .filter((c) => c.category !== "" && c.category !== "0") // skip truly blank rows
      .map((c) => ({
        factor_id: Number(c.category),
        // ✅ Empty value or "-1" both become -1 (ALL)
        value_id: c.value === "" || c.value === "-1" ? -1 : Number(c.value),
    })),
    // factor_values: expense.categories.map((c) => ({
    //   factor_id: Number(c.category),
    //   value_id: Number(c.value),
    // })),
  };
};
