import { GetRule } from "../../../server/api/getAllRule";
import { GetExpenseType } from "../../../server/api/getExpenseType";
import { GetRuleValues } from "../../../server/api/getAllRulesValues";
import { DisplayExpenseData } from "./useExpenseColumns";
import { Factor, ExpenseType } from "../../../components/utis/payloadBuilder";

export const mapApiToDisplayData = (data: any[]): DisplayExpenseData[] => {
  return data.map((item, index) => ({
    id: item.rule_id != null ? item.rule_id.toString() : `temp_${index}`,
    expenseType: item.expense_type_id != null ? item.expense_type_id.toString() : "unknown",
    expenseTypeName: item.expense_type || "", // Add the expense type name from API
    maxAmount: item.max_amount != null ? item.max_amount.toString() : "0",
    validFrom: item.valid_from || null,
    validTo: item.valid_to || null,
    _index: index,
    categories: Array.isArray(item.factor_values)
      ? item.factor_values.map((f: any) => ({
          category: f.factor_id?.toString() ?? "",
          value: f.value_id?.toString() ?? "",
        }))
      : [],
  }));
};

export const fetchRule = async (
  setExpenseTypes: React.Dispatch<React.SetStateAction<DisplayExpenseData[]>>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
) => {
  try {
    setLoading(true);
    const response = await GetRule();
    const data = response.data || [];
    const displayData = mapApiToDisplayData(data);
    setExpenseTypes(displayData);
  } catch (error) {
    console.error("Error loading rules:", error);
  } finally {
    setLoading(false);
  }
};

export const fetchExpenseType = async (
  setExpenseTypesMaster: React.Dispatch<React.SetStateAction<ExpenseType[]>>,
  setExpenseTypeOptions: React.Dispatch<
    React.SetStateAction<{ label: string; value: string }[]>
  >
) => {
  try {
    const response = await GetExpenseType();
    const data: ExpenseType[] = response.data || [];
    setExpenseTypesMaster(data);

    const options = data.map((item) => ({
      label: item.expense_type,
      value: item.expense_type_id.toString(),
    }));
    setExpenseTypeOptions(options);
  } catch (error) {
    console.error("Error fetching expense types:", error);
  }
};

export const fetchRuleValues = async (
  setFactors: React.Dispatch<React.SetStateAction<Factor[]>>,
  setCategoryOptions: React.Dispatch<React.SetStateAction<{ label: string; value: string }[]>>,
  setValueOptions: React.Dispatch<
    React.SetStateAction<Record<string, { label: string; value: string }[]>>
  >,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
) => {
  try {
    setLoading(true);
    const response = await GetRuleValues();
    const data: Factor[] = response.data || [];
    setFactors(data);
    // ✅ Filter out Department from the dropdown
    const EXCLUDED_FACTORS = ["department"]; // lowercase for case-insensitive match

    const visibleFactors = data.filter(
      (factor) => !EXCLUDED_FACTORS.includes(factor.factor_name.toLowerCase())
    );

    const categories = visibleFactors.map((factor) => ({
      label: factor.factor_name,
      value: factor.factor_id.toString(),
    }));
    setCategoryOptions(categories);

    const values: Record<string, { label: string; value: string }[]> = {};
    data.forEach((factor) => {
      values[factor.factor_id] = factor.values.map((val) => ({
        label: val.description,
        value: val.value_id.toString(),
      }));
    });
    setValueOptions(values);
  } catch (error) {
    console.error("Error fetching rule values:", error);
  } finally {
    setLoading(false);
  }
};