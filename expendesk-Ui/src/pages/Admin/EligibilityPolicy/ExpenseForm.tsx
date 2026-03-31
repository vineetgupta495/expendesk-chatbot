import React, { useState, useEffect } from "react";
import { Box, Grid } from "@mui/material";
import { useTranslation } from "react-i18next";
import FormActions from "../../../components/FormActions";
import BasicInformationSection from "./BasicInformationSection";
import CategoryRulesSection from "./CategoryRulesSection";
;

interface OptionType {
  label: string;
  value: string;
}

interface ExpenseFormData {
  expenseType: OptionType | null;
  maxAmount: string | number;
  validFrom: Date | null;
  validTo: Date | null;
  categories: { category: string; value: string }[];
}

interface ExpenseFormProps {
  onDataChange: (data: ExpenseFormData) => void;
  onSave?: () => void;
  onCancel?: () => void;
  initialData?: ExpenseFormData;
  expenseTypeOptions: OptionType[];
  categoryOptions: OptionType[];
  valueOptions: Record<string, OptionType[]>;
  editIndex: any;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  onDataChange,
  onSave,
  onCancel,
  initialData,
  expenseTypeOptions,
  categoryOptions,
  valueOptions,
  editIndex,
}) => {
  const { t } = useTranslation();

  const getInitialFormData = (): ExpenseFormData => {
    return initialData || {
      expenseType: null,
      maxAmount: "",
      validFrom: null,
      validTo: null,
      categories: [{ category: "", value: "" }],
    };
  };

  const [formData, setFormData] = useState<ExpenseFormData>(getInitialFormData());

  useEffect(() => {
    const newFormData = getInitialFormData();
    setFormData(newFormData);
    onDataChange(newFormData);
  }, [initialData]);

  const handleChange = (field: keyof ExpenseFormData, value: any) => {
    const newData = {
      ...formData,
      [field]: value,
    };
    setFormData(newData);
    onDataChange(newData);
  };

  const handleCategoryChange = (
    index: number,
    field: "category" | "value",
    newValue: string
  ) => {
    const updatedCategories = [...formData.categories];
    updatedCategories[index] = {
      ...updatedCategories[index],
      [field]: newValue,
      ...(field === "category" ? { value: "" } : {}),
    };
    handleChange("categories", updatedCategories);
  };

  const addCategoryRow = (index: number) => {
    const updated = [...formData.categories];
    updated.splice(index + 1, 0, { category: "", value: "" });
    handleChange("categories", updated);
  };

  const removeCategoryRow = (index: number) => {
    const updatedCategories = formData.categories.filter((_, i) => i !== index);
    handleChange("categories", updatedCategories);
  };

  const handleSave = () => {
    if (onSave) onSave();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
  };
  const isFormValid =
    !!formData.expenseType &&
    formData.expenseType.value.trim() !== "" &&
    !!formData.maxAmount &&
    String(formData.maxAmount).trim() !== "" &&
    !!formData.validFrom &&
    !!formData.validTo &&
    !!formData.categories &&
    String(formData.categories[0].category).trim() !== "" &&
    String(formData.categories[0].value).trim() !== "";
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 3,
        background: "linear-gradient(145deg, #ffffff 0%, #f8faff 100%)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        maxWidth: "100%",
      }}
    >
      <Grid container spacing={1.5}>
        <Grid item xs={12}>
          <BasicInformationSection
            formData={formData}
            expenseTypeOptions={expenseTypeOptions}
            handleChange={handleChange}
            t={t}
          />
        </Grid>

        <Grid item xs={12}>
          <CategoryRulesSection
            categories={formData.categories}
            categoryOptions={categoryOptions}
            valueOptions={valueOptions}
            handleCategoryChange={handleCategoryChange}
            addCategoryRow={addCategoryRow}
            removeCategoryRow={removeCategoryRow}
            t={t}
          />
        </Grid>

        <Grid item xs={12}>
          <Box
            sx={{
              background: "#fafafa",
              borderRadius: 2,
              border: "1px solid #e0e0e0",
              p: 2,
            }}
          >
            <FormActions
              onCancel={handleCancel}
              onSave={handleSave}
              isFormValid={isFormValid}
              editIndex={editIndex}
              hasDefaultDate = {true}
              hasUserChangedDate={true}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExpenseForm;