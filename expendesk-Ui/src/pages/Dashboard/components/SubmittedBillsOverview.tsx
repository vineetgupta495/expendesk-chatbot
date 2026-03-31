import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  useTheme,
  Grid,
  Tooltip
} from "@mui/material";
import CustomDatePicker from "../../../components/InputFields/InputDateField";
import { getYear, startOfYear } from "date-fns";

const budgetData = [
  { category: "Travel", spent: 3200, budget: 5000 },
  { category: "Meals", spent: 1800, budget: 2500 },
  { category: "Accommodation", spent: 1200, budget: 1500 },
  { category: "Miscellaneous", spent: 400, budget: 1000 },
];

export const BudgetVsActual = () => {
  const theme = useTheme();

  const initialDate: Date = startOfYear(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedYear, setSelectedYear] = useState<number>(getYear(initialDate));

  const handleDateChange = (date: Date | null): void => {
    if (date) {
      setSelectedDate(date);
      setSelectedYear(getYear(date));
      // fetchYearlyExpenses(getYear(date));
    }
  };

  return (
    <Card elevation={1} sx={{ borderRadius: 2, height: "106%" }}>
      <CardContent>
        <Box>
          <Grid container direction="row" spacing={1}>
            <Grid item xs={12} sm={6} md={6} lg={6}>
              <Grid item xs={12} sm={12} md={12} lg={12}>

                <Typography variant="body1" fontWeight={600} color="#5e35b1">
                  Budget vs Actual
                </Typography>

              </Grid>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
              md={6}
              lg={6}
              style={{
                display: "flex",
              }}
              sx={{ marginBottom: 1 }}
            >
              <Tooltip title="Indicative & Under Construction">

                <CustomDatePicker
                  label="Select Year"
                  value={selectedDate}
                  onChange={handleDateChange}
                  format="yyyy" // show only year in the input field
                  required
                />
              </Tooltip>
            </Grid>
          </Grid>
        </Box>

        {budgetData.map((item) => {
          const percentage = (item.spent / item.budget) * 100;

          return (
            <Box key={item.category} mb={2} mt={1}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                <Typography variant="body2" fontWeight={500}>
                  {item.category}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ${item.spent} / ${item.budget}
                </Typography>
              </Box>

              <LinearProgress
                variant="determinate"
                value={percentage}
                sx={{
                  height: 10,
                  borderRadius: 4,
                  backgroundColor: theme.palette.grey[300],
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: percentage < 100 ? theme.palette.secondary.main : theme.palette.error.main,
                  },
                }}
              />
            </Box>
          );
        })}
      </CardContent>
    </Card >
  );
};
