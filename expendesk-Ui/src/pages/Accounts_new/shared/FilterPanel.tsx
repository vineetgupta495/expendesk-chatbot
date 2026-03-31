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
import { FilterCriteria } from '../types/types';
import { GetAllEMployees } from "../../../server/api/getAllEmployees";
import { GetAllDepartments } from '../../../server/api/getAllDepartments';
import { useState, useEffect } from 'react';
import CustomDatePicker from '../../../components/InputFields/InputDateField';
import { statusMap, statusMap1 } from '../../../config';
import { useTranslation } from 'react-i18next';
import { authService } from "../../../services/api";

interface FilterPanelProps {
    filters: FilterCriteria;
    onFilterChange: (filters: FilterCriteria) => void;
    title?: string;
    onSearch: (filters: FilterCriteria) => void;
}


const projects = [
    { value: 'Veridata', label: 'Veridata' },
    { value: 'Expendesk', label: 'Expendesk' },
];

const costTypes = [
    { value: 'Food', label: 'Food Expenses' },
    { value: 'Travel', label: 'Travel Expenses' },
];

const statusTypes = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'in process', label: 'In Process' },
    { value: 'query', label: 'Query' },
];

export default function FilterPanel({ filters, onFilterChange, title = "Filter Criteria", onSearch }: FilterPanelProps) {
    const theme = useTheme();
    const { t } = useTranslation()
    const [employees, setEmployees] = useState<{ value: ''; label: 'All' }[]>([]);
    const [departments, setDepartments] = useState<{ value: ''; label: 'All' }[]>([]);
    const [loading, setLoading] = useState(false);
    const employeeRole = authService.getListOfRole();

    console.log("employeeRole", employeeRole)

    const handleFilterChange = (field: keyof FilterCriteria, value: string) => {
        const updatedFilters: FilterCriteria = { ...filters, [field]: value };

        if (field === 'employee_id') {
            const selected = employees.find(emp => emp.value === value);
            updatedFilters.employee_name = selected?.label || '';
        }

        if (field === 'department_id') {
            const selected = departments.find(dep => dep.value === value);
            updatedFilters.department_name = selected?.label || '';
        }

        if (field === 'status_types') {
            const selectedStatus = statusMap[value];
            updatedFilters.status_label = selectedStatus || '';
        }

        // (Optional) Repeat similarly for cost_id/project_id if needed

        onFilterChange(updatedFilters);
    };

    const handleClearFilters = () => {
        const clearedFilters = {
            employee_id: '',
            department_id: '',
            from_date: '',
            to_date: '',
            cost_id: '',
            project_id: '',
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


    useEffect(() => {
        handleGetEmployeeList();
        handleGetDepartmentList();
    }, []);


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
                        label={t("account.Employee")}
                        value={filters.employee_id}
                        onChange={(e) => handleFilterChange('employee_id', e.target.value)}
                        variant="outlined"
                        size="small"
                        disabled={loading}
                    >
                        {/* <MenuItem value="">All Employees</MenuItem> */}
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
                        label={t("account.Department")}
                        value={filters.department_id}
                        onChange={(e) => handleFilterChange('department_id', e.target.value)}
                        variant="outlined"
                        size="small"
                    >
                        {/* <MenuItem value="">All Departments</MenuItem> */}
                        {departments.map((dept) => (
                            <MenuItem key={dept.value} value={dept.value}>
                                {dept.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>

                {employeeRole && !employeeRole.includes("ROLE_ACCOUNTS") && (
                    <Grid item xs={12} md={1.5}>
                        <TextField
                            select
                            fullWidth
                            label={t("account.Status")}
                            value={filters.status_types}
                            onChange={(e) => handleFilterChange("status_types", e.target.value)}
                            variant="outlined"
                            size="small"
                            disabled={loading}
                        >
                            {Object.entries(statusMap1).map(([key, label]) => (
                                <MenuItem key={key} value={key}>
                                    {label}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                )}


                <Grid item xs={12} md={1.5}>
                    <FormControl fullWidth size="small">
                        <InputLabel>{t("account.Projects")}</InputLabel>
                        <Select
                            label={t("account.Projects")}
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
                        <InputLabel>{t("account.CostTypes")}</InputLabel>
                        <Select
                            label="Cost Types"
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
                        label={t("common.FromDate")}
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
                        label={t("common.ToDate")}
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
                        <Tooltip title={t("common.Search")}>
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
                        <Tooltip title={t("common.ClearFilters")}>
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