import React from "react";
import { Box, Typography } from "@mui/material";
import CategoryRow from "./CategoryRow";

interface OptionType {
  label: string;
  value: string;
}

interface CategoryRulesSectionProps {
  categories: { category: string; value: string }[];
  categoryOptions: OptionType[];
  valueOptions: Record<string, OptionType[]>;
  handleCategoryChange: (
    index: number,
    field: "category" | "value",
    newValue: string
  ) => void;
  addCategoryRow: (index: number) => void;
  removeCategoryRow: (index: number) => void;
  t: (key: string) => string;
}

const CategoryRulesSection: React.FC<CategoryRulesSectionProps> = ({
  categories,
  categoryOptions,
  valueOptions,
  handleCategoryChange,
  addCategoryRow,
  removeCategoryRow,
  t,
}) => {
  const filteredCategoryOptions = categoryOptions.filter(opt => opt.value !== "3");

    // ✅ Filter out Department (category "3") from display
  const visibleCategories = categories
    .map((cat, originalIndex) => ({ ...cat, originalIndex }))
    .filter(cat => cat.category !== "3");
  return (
    <Box sx={{ mb: 1 }}>
      <Typography
        variant="subtitle2"
        sx={{
          fontWeight: 600,
          mb: 1,
          color: "#1976d2",
          fontSize: "0.85rem",
          display: "flex",
          alignItems: "center",
          gap: 0.5,
        }}
      >
        🏷️ {t("privacyPolicy.CategoryRules")}
      </Typography>

      <Box
        sx={{
          background: "#fafafa",
          borderRadius: 2,
          border: "1px solid #e0e0e0",
          overflow: "hidden",
        }}
      >
        {visibleCategories.map((cat, index) => (
          <Box
            key={index}
            sx={{
              ...(index > 0 && {
                borderTop: "1px solid #e0e0e0",
              }),
            }}
          >
            <CategoryRow
              index={index}
              category={cat.category}
              value={cat.value}
              categoryOptions={filteredCategoryOptions}
              valueOptions={valueOptions}
              formDataCategories={categories}
              handleCategoryChange={handleCategoryChange}
              addCategoryRow={addCategoryRow}
              removeCategoryRow={removeCategoryRow}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default CategoryRulesSection;