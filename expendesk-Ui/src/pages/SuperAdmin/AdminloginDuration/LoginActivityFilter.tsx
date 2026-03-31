import { Box, Grid, Paper, Typography, TextField, useTheme } from "@mui/material";
import { useState } from "react";
import FilterActionButtons from "../../Expense/Reports/Filter/FilterActionButtons";

interface Props {
  onSearch: (filters: any) => void;
}

const LoginActivityFilter = ({ onSearch }: Props) => {
  const theme = useTheme();

  const today = new Date().toISOString().slice(0, 10);

  const [filters, setFilters] = useState({
    tenantCode: "",
    fromDate: "",
    toDate: today,
  });

  const handleChange = (name: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = () => {
    onSearch(filters);
  };

  const handleClear = () => {
    const resetFilters = {
      tenantCode: "",
      fromDate: "",
      toDate: today,
    };

    setFilters(resetFilters);
    onSearch(resetFilters);
  };

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          mb: 2,
          borderRadius: 2,
          border: "2px solid transparent",
          background: `linear-gradient(135deg, ${theme.palette.primary.light}15, ${theme.palette.secondary.light}15)`,
          backdropFilter: "blur(8px)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs="auto">
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: theme.palette.primary.main,
                fontSize: "1rem",
              }}
            >
              Login Activity
            </Typography>
          </Grid>

          <Grid item xs>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Tenant Code"
                  value={filters.tenantCode}
                  onChange={(e) =>
                    handleChange("tenantCode", e.target.value)
                  }
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  type="date"
                  size="small"
                  label="From Date"
                  InputLabelProps={{ shrink: true }}
                  value={filters.fromDate}
                  onChange={(e) =>
                    handleChange("fromDate", e.target.value)
                  }
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  type="date"
                  size="small"
                  label="To Date"
                  InputLabelProps={{ shrink: true }}
                  value={filters.toDate}
                  onChange={(e) =>
                    handleChange("toDate", e.target.value)
                  }
                  fullWidth
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item>
            <FilterActionButtons
              onSearch={handleSearch}
              onClear={handleClear}
            />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default LoginActivityFilter;