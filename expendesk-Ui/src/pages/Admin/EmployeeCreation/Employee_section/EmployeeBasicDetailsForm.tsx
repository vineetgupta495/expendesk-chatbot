import React, { useState } from "react";
import { Box, Grid, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import EmployeeTextField from "./EmployeeTextField";
import PasswordField from "./PasswordField";
import EmployeeDropdown from "./EmployeeDropdown";

interface EmployeeData {
  employee_name: string;
  employee_code: string;
  email_id: string;
  password: string;
  city_id: string | number;
  grade_id: string | number;
  designation_id: string | number;
  department_id: string | number;
  role_ids: (string | number)[];
}

interface EmployeeBasicDetailsFormProps {
  initialData: any;
  errors: Record<string, string>;
  editIndex: any;
  handleChange: (field: keyof EmployeeData, value: any) => void;
  cityOptions: { label: string; value: string | number }[];
  gradeOptions: { label: string; value: string | number }[];
  designationOptions: { label: string; value: string | number }[];
  departmentOptions: { label: string; value: string | number }[];
  roleOption: { label: string; value: string | number }[];
}

const EmployeeBasicDetailsForm: React.FC<EmployeeBasicDetailsFormProps> = ({
  initialData,
  errors,
  editIndex,
  handleChange,
  cityOptions,
  gradeOptions,
  designationOptions,
  departmentOptions,
  roleOption,
}) => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const theme = useTheme();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const fieldProps = {
    sx: {
      backgroundColor: theme.palette.background.paper,
      borderRadius: 2,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      "& .MuiInputBase-input": { padding: "8px" },
      "& .MuiFormLabel-root": {
        color: theme.palette.text.primary,
        fontWeight: 300,
        fontSize: "0.875rem",
      },
      "& .MuiOutlinedInput-root": {
        "& fieldset": { borderColor: theme.palette.divider },
        "&:hover fieldset": { borderColor: theme.palette.primary.main },
        "&.Mui-focused fieldset": { borderColor: theme.palette.secondary.main },
      },
    },
  };

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 3,
        ml: 2,
        mt: 2,
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <EmployeeTextField
            label={t("employeeCreation.employeeName")}
            name="employee_name"
            value={initialData.employee_name || ""}
            onChange={(e) => handleChange("employee_name", e.target.value)}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeTextField
            label={t("employeeCreation.employeeCode")}
            name="employee_code"
            value={initialData.employee_code || ""}
            onChange={(e) => handleChange("employee_code", e.target.value)}
            disabled={editIndex !== null}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeTextField
            label={t("employeeCreation.email")}
            name="email_id"
            value={initialData.email_id || ""}
            onChange={(e) => handleChange("email_id", e.target.value)}
            error={!!errors.email_id}
            helperText={errors.email_id}
            disabled={editIndex !== null}
            fieldProps={fieldProps}
          />
        </Grid>

        {/* {editIndex === null && (
          <Grid item xs={12} sm={4}>
            <PasswordField
              label={t("employeeCreation.password")}
              value={initialData.password || ""}
              onChange={(e) => handleChange("password", e.target.value)}
              error={!!errors.password}
              helperText={errors.password}
              showPassword={showPassword}
              togglePasswordVisibility={togglePasswordVisibility}
              theme={theme}
              fieldProps={fieldProps}
            />
          </Grid>
        )} */}

        <Grid item xs={12} sm={4}>
          <EmployeeDropdown
            label={t("employeeCreation.city")}
            name="city_id"
            value={initialData.city_id || ""}
            onChange={(e) => handleChange("city_id", e.target.value)}
            options={cityOptions}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeDropdown
            label={t("employeeCreation.grade")}
            name="grade_id"
            value={initialData.grade_id || ""}
            onChange={(e) => handleChange("grade_id", e.target.value)}
            options={gradeOptions}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeDropdown
            label={t("employeeCreation.designation")}
            name="designation_id"
            value={initialData.designation_id || ""}
            onChange={(e) => handleChange("designation_id", e.target.value)}
            options={designationOptions}
            disabled={!initialData.grade_id}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeDropdown
            label={t("employeeCreation.department")}
            name="department_id"
            value={initialData.department_id || ""}
            onChange={(e) => handleChange("department_id", e.target.value)}
            options={departmentOptions}
            fieldProps={fieldProps}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <EmployeeDropdown
            label={t("employeeCreation.roles")}
            name="role_ids"
            value={(initialData.role_ids || []).map(String)}
            onChange={(e) => handleChange("role_ids", e.target.value)}
            options={roleOption}
            multiple
            fieldProps={fieldProps}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmployeeBasicDetailsForm;