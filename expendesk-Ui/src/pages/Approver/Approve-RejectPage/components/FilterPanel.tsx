import React from 'react';
import {
    Box,
    Grid,
    TextField,
    MenuItem,
    IconButton,
    Typography,
    Divider,
    Paper,
    FormControl,
    InputLabel,
    Select,
    SelectChangeEvent,
    useTheme,
    Tooltip,
} from '@mui/material';
import { Search, Clear, CalendarToday, FilterList } from '@mui/icons-material';
import { FilterCriteria } from '../../../Accounts_new/types/types';
import { GetAllEMployees } from '../../../../server/api/getAllEmployees';
import { GetAllDepartments } from '../../../../server/api/getAllDepartments';
import { GetExpenseType } from '../../../../server/api/getExpenseType';
import { useState, useEffect } from 'react';
import CustomDatePicker from '../../../../components/InputFields/InputDateField';
import { statusMap } from '../../../../config';
import { useTranslation } from "react-i18next";


interface FilterPanelProps {
    filters: FilterCriteria;
    onFilterChange: (filters: FilterCriteria) => void;
    title?: string;
    onSearch: (filters: FilterCriteria) => void;
}

const employees = [
    { value: 'john.doe', label: 'John Doe' },
    { value: 'jane.smith', label: 'Jane Smith' },
    { value: 'mike.johnson', label: 'Mike Johnson' },
    { value: 'sarah.wilson', label: 'Sarah Wilson' },
];

const departments = [
    { value: 'engineering', label: 'Engineering' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'finance', label: 'Finance' },
];

const projects = [
    { value: 'Veridata', label: 'Veridata' },
    { value: 'Expendesk', label: 'Expendesk' },
];

const costTypes = [
    { value: 'Food', label: 'Food Expenses' },
    { value: 'Travel', label: 'Travel Expenses' },
];

const category = [
    { value: 'food', label: 'Food' },
    { value: 'conveyance', label: 'Conveyance' },
    { value: 'accommodation', label: 'Accommodation' },
];

export default function FilterPanel({ filters, onFilterChange, title = "Filter Criteria", onSearch }: FilterPanelProps) {
    const theme = useTheme();
    const [employees, setEmployees] = useState<{ value: ''; label: 'All' }[]>([]);
    const [departments, setDepartments] = useState<{ value: ''; label: 'All' }[]>([]);
    const [expenses, setExpenses] = useState<{ value: ''; label: 'All' }[]>([]);
    const [loading, setLoading] = useState(false);


    const handleFilterChange = (field: keyof FilterCriteria, value: string) => {
        let updatedFilters: FilterCriteria = { ...filters };

        if (value === "0") {
            // set field as null if "0" is selected
            updatedFilters[field] = " " as any;
        } else {
            updatedFilters[field] = value as any;

            if (field === "employee_id") {
                const selected = employees.find(emp => emp.value === value);
                updatedFilters.employee_name = selected?.label || "";
            }

            if (field === "department_id") {
                const selected = departments.find(dep => dep.value === value);
                updatedFilters.department_name = selected?.label || "";
            }

            if (field === "expense_type_id") {
                const selected = expenses.find(exp => exp.value === value);
                updatedFilters.expense_type = selected?.label || "";
            }
        }

        console.log("updatedFilters", updatedFilters);
        onFilterChange(updatedFilters);
    };



    const handleClearFilters = () => {
        const clearedFilters = {
            employee_id: '',
            department_id: '',
            from_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
            to_date: new Date().toISOString().slice(0, 10),
            cost_id: '',
            project_id: '',
            expense_type_id: '',
        };

        onFilterChange(clearedFilters);   // Update filter UI state
        onSearch(clearedFilters);         // Trigger search with nulls
    };

    const handleSearch = () => {
        onSearch(filters); // 🔄 Call the parent handler
    };

    console.log("filters", filters)

    const handleGetEmployeeList = async () => {
        try {
            setLoading(true);
            const response = await GetAllEMployees();
            if (response?.data) {
                const employeeOptions = [
                    { value: '0', label: 'All' }, // Add this at the top
                    ...response.data.map((employee: any) => ({
                        value: employee.employee_id,
                        label: employee.employee_name,
                    })),
                ];
                setEmployees(employeeOptions);
            }
        } catch (error) {
            console.error("Error fetching employee list:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGetDepartmentList = async () => {
        try {
            setLoading(true);
            const response = await GetAllDepartments();
            if (response?.data) {
                const departmentOptions = [
                    { value: '0', label: 'All' }, // Add this at the top
                    ...response.data.map((dept: any) => ({
                        value: dept.department_id,
                        label: dept.department_name,
                    })),
                ];
                setDepartments(departmentOptions);
            }
        } catch (error) {
            console.error("Error fetching employee list:", error);
        } finally {
            setLoading(false);
        }
    };


    const handleGetExpenseList = async () => {
        try {
            setLoading(true);
            const response = await GetExpenseType();
            console.log("expense response", response.data)
            if (response?.data) {
                const expenseOptions = [
                    { value: '0', label: 'All' }, // Add this at the top
                    ...response.data.map((exp: any) => ({
                        value: exp.expense_type_id,
                        label: exp.expense_type,
                    })),
                ];
                setExpenses(expenseOptions);
            }
        } catch (error) {
            console.error("Error fetching employee list:", error);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        handleGetEmployeeList();
        handleGetDepartmentList();
        handleGetExpenseList();
    }, []);

    console.log("expenses", expenses)
    const { t } = useTranslation();

    const parseLocalDate = (dateStr: string) => {
        const [year, month, day] = dateStr.split('-').map(Number);
        return new Date(year, month - 1, day); // ✅ month is 0-indexed
    };

    const formatDateToYMD = (date: Date): string => {
        return date.toLocaleDateString('en-CA'); // Outputs '2025-07-01'
    };

    return (
        <Paper elevation={2} sx={{ p: 1.5, mb: 1, bgcolor: theme.palette.primary.light }}>
            <Grid container spacing={1} alignItems="center">
                <Grid item xs={12} md={1.5}>
                    <TextField
                        select
                        fullWidth
                        label={t("Approver.ApproverCatDayWiseExpenseReport.employee")}
                        value={filters.employee_id}
                        onChange={(e) => handleFilterChange('employee_id', e.target.value)}
                        variant="outlined"
                        size="small"
                        disabled={loading}
                    >
                        {employees.map((employee) => (
                            <MenuItem key={employee.value} value={employee.value}>
                                {employee.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>

                <Grid item xs={12} md={1.5}>
                    <TextField
                        select
                        fullWidth
                        label={t("Approver.ApproverCatDayWiseExpenseReport.department")}
                        value={filters.department_id}
                        onChange={(e) => handleFilterChange('department_id', e.target.value)}
                        variant="outlined"
                        size="small"
                    >
                        {departments.map((dept) => (
                            <MenuItem key={dept.value} value={dept.value}>
                                {dept.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>

                <Grid item xs={12} md={1.5}>
                    <TextField
                        select
                        fullWidth
                        label={t("Approver.ApproverCatDayWiseExpenseReport.expenseType")}
                        value={filters.expense_type}
                        onChange={(e) => handleFilterChange('expense_type_id', e.target.value)}
                        variant="outlined"
                        size="small"
                        disabled={loading}
                    >

                        {expenses.map((exp) => (
                            <MenuItem key={exp.value} value={exp.value}>
                                {exp.label}
                            </MenuItem>
                        ))}

                    </TextField>
                </Grid>

                <Grid item xs={12} md={1.5}>
                    <FormControl fullWidth size="small">
                        <InputLabel>{t("Approver.ApproverCatDayWiseExpenseReport.project")}</InputLabel>
                        <Select
                            label={t("Approver.ApproverCatDayWiseExpenseReport.project")}
                            startAdornment={<FilterList sx={{ mr: 1, color: 'text.secondary' }} />}
                        >
                            <MenuItem value="">All Projects</MenuItem>
                            {projects.map((proj) => (
                                <MenuItem key={proj.value} value={proj.value}>{proj.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>

                <Grid item xs={12} md={1.5}>
                    <FormControl fullWidth size="small">
                        <InputLabel>{t("Approver.ApproverCatDayWiseExpenseReport.costTypes")}</InputLabel>
                        <Select
                            label={t("Approver.ApproverCatDayWiseExpenseReport.costTypes")}
                            startAdornment={<FilterList sx={{ mr: 1, color: 'text.secondary' }} />}
                        >
                            <MenuItem value="">All Costs</MenuItem>
                            {costTypes.map((cost) => (
                                <MenuItem key={cost.value} value={cost.value}>{cost.label}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} md={1.5}>
                    <CustomDatePicker
                        label={t("Approver.ApproverCatDayWiseExpenseReport.formDate")}
                        value={filters.from_date ? parseLocalDate(filters.from_date) : null}
                        onChange={(date) =>
                            handleFilterChange('from_date', date ? formatDateToYMD(date) : '')
                        }
                        format="dd-MM-yyyy"
                        inputPadding="10.5px"
                    />
                </Grid>

                <Grid item xs={12} md={1.5}>
                    <CustomDatePicker
                        label={t("Approver.ApproverCatDayWiseExpenseReport.toDate")}
                        value={filters.to_date ? parseLocalDate(filters.to_date) : null}
                        onChange={(date) =>
                            handleFilterChange('to_date', date ? formatDateToYMD(date) : '')
                        }
                        format="dd-MM-yyyy"
                        inputPadding="10.5px"
                        disabled={!filters.from_date}
                    />
                </Grid>

                <Grid item xs={12} md={1}>
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Tooltip title={t("Approver.ApproverCatDayWiseExpenseReport.search")}>
                            <IconButton
                                color="primary"
                                onClick={handleSearch}
                                sx={{
                                    bgcolor: theme.palette.primary.main,
                                    color: 'white',
                                    '&:hover': { bgcolor: theme.palette.primary.dark }
                                }}
                            >
                                <Search />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("Approver.ApproverCatDayWiseExpenseReport.clearFilters")}>
                            <IconButton
                                color="secondary"
                                onClick={handleClearFilters}
                                sx={{
                                    bgcolor: theme.palette.grey[300],
                                    '&:hover': { bgcolor: theme.palette.grey[400] }
                                }}
                            >
                                <Clear />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Grid>
            </Grid>
        </Paper>
    );
}