import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import CustomDatePicker from "../../../components/InputFields/InputDateField";
import CustomTextInputField from "../../../components/InputFields/InputTextField";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import FieldWrapper from "./FieldWrapper";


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

interface BasicInformationSectionProps {
  formData: ExpenseFormData;
  expenseTypeOptions: OptionType[];
  handleChange: (field: keyof ExpenseFormData, value: any) => void;
  t: (key: string) => string;
}

const BasicInformationSection: React.FC<BasicInformationSectionProps> = ({
  formData,
  expenseTypeOptions,
  handleChange,
  t,
}) => {
  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f8faff 0%, #e3f2fd 100%)",
        p: 2,
        borderRadius: 2,
        mb: 1,
        border: "1px solid #e0e7ff",
      }}
    >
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
        📋 {t("privacyPolicy.BasicInformation")}
      </Typography>

      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={3}>
          <FieldWrapper>
            <CustomDropdown
              label={t("privacyPolicy.expenseType")}
              name="expenseType"
              value={formData.expenseType?.value || ""}
              onChange={(e) => {
                const selectedValue = e.target.value;
                const selectedOption = {
                  label:
                    selectedValue.charAt(0).toUpperCase() +
                    selectedValue.slice(1),
                  value: selectedValue,
                };
                handleChange("expenseType", selectedOption);
              }}
              required
              options={expenseTypeOptions}
              inputPadding="10.5px"
              fullWidth
            />
          </FieldWrapper>
        </Grid>

        <Grid item xs={12} sm={3}>
          <FieldWrapper>
            <CustomTextInputField
              label={t("privacyPolicy.maxAmount")}
              name="maxAmount"
              type="number"
              value={formData.maxAmount}
              onChange={(e) => handleChange("maxAmount", e.target.value)}
              validateOnTouch
              required
              inputPadding="10.5px"
            />
          </FieldWrapper>
        </Grid>

        <Grid item xs={12} sm={3}>
          <FieldWrapper>
            <CustomDatePicker
              label={t("privacyPolicy.ValidFrom")}
              value={formData.validFrom}
              onChange={(date) => handleChange("validFrom", date)}
              clearable
              required
              inputPadding="10.55px"
            />
          </FieldWrapper>
        </Grid>

        <Grid item xs={12} sm={3}>
          <FieldWrapper>
            <CustomDatePicker
              label={t("privacyPolicy.ValidTo")}
              value={formData.validTo}
              onChange={(date) => handleChange("validTo", date)}
              clearable
              required
              inputPadding="10.5px"
              minDate={formData.validFrom || undefined}
            />
          </FieldWrapper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BasicInformationSection;