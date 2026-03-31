import React, { useEffect, useState } from "react";
import {
    Paper,
    Grid,
    TextField,
    MenuItem,
    IconButton,
    Box
} from "@mui/material";
import { Search, Clear } from "@mui/icons-material";
import { GetAllDepartments } from "../../../server/api/getAllDepartments";

interface DepartmentFilterPanelProps {
    filters: {
        department_id: number | null;
        from_date: string | null;
        to_date: string | null;
    };
    onFilterChange: (field: string, value: any) => void;
    onSearch: () => void;
    onClear: () => void;
}

export default function DepartmentFilterPanel({
    filters,
    onFilterChange,
    onSearch,
    onClear
}: Readonly<DepartmentFilterPanelProps>) {

    const [departments, setDepartments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchDepartments = async () => {
        try {

            setLoading(true);

            const response = await GetAllDepartments();

            if (response?.data) {

                const list = [
                    { department_id: 0, department_name: "All" },
                    ...response.data
                ];

                setDepartments(list);
            }

        } catch (error) {
            console.error("Error fetching departments", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    return (
        <Paper elevation={2} sx={{ p: 1.5, mb: 2, bgcolor: "primary.light" }}>
            <Grid container spacing={1} alignItems="center">

                {/* Department */}
                <Grid item xs={12} md={3}>
                    <TextField
                        select
                        fullWidth
                        label="Department"
                        size="small"
                        value={filters.department_id}
                        disabled={loading}
                        onChange={(e) => {

                            onFilterChange("department_id", e.target.value);
                        }}
                    >
                        {departments.map((dept) => (
                            <MenuItem
                                key={dept.department_id}
                                value={dept.department_id}
                            >
                                {dept.department_name}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>

                {/* From Date */}
                <Grid item xs={12} md={2}>
                    <TextField
                        type="date"
                        label="From Date"
                        fullWidth
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={filters.from_date}
                        onChange={(e) =>
                            onFilterChange("from_date", e.target.value)
                        }
                    />
                </Grid>

                {/* To Date */}
                <Grid item xs={12} md={2}>
                    <TextField
                        type="date"
                        label="To Date"
                        fullWidth
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={filters.to_date}
                        onChange={(e) =>
                            onFilterChange("to_date", e.target.value)
                        }
                    />
                </Grid>

                {/* Buttons */}
                <Grid item xs={12} md={2}>
                    <Box display="flex" gap={1}>
                        <IconButton
                            onClick={onSearch}
                            sx={{
                                bgcolor: "primary.main",
                                color: "white",
                                "&:hover": { bgcolor: "primary.dark" }
                            }}
                        >
                            <Search />
                        </IconButton>

                        <IconButton
                            onClick={onClear}
                            sx={{
                                bgcolor: "grey.300",
                                "&:hover": { bgcolor: "grey.400" }
                            }}
                        >
                            <Clear />
                        </IconButton>
                    </Box>
                </Grid>

            </Grid>
        </Paper>
    );
}