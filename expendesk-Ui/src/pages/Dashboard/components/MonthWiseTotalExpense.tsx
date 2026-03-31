import { useState, useEffect, ReactElement } from "react";
import { useTheme } from "@mui/material/styles";
import { Box, Grid, Typography, Tooltip, useMediaQuery } from "@mui/material";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { getYear, startOfYear } from "date-fns";
import MainCard from "../../../components/MainCard/MainCard";
import EarningCard from "../../../components/Card/Skeleton/EarningCard";
import FetchMonthWiseTotalExpenseData from "../chart_data/fetch_month_wise_total_expense_data";
import { authService } from "../../../services/api";
import CustomDatePicker from "../../../components/InputFields/InputDateField";
import { GetYearlyExpense } from "../../../server/api/getYearlyExpense";


interface ChartDataState {
  height: number;
  type: "line" | "area" | "bar" | "pie" | "donut" | "radialBar" | "scatter" | "bubble" | "heatmap" | "candlestick" | "boxPlot" | "radar" | "polarArea" | "rangeBar" | "rangeArea" | "treemap";
  options: ApexOptions;
  series: any[];
}

interface TotalOrderLineChartCardProps {
  isLoading: boolean;
}


const MonthWiseTotalExpense = ({ isLoading }: TotalOrderLineChartCardProps): ReactElement => {
  const [chartData, setChartData] = useState<ChartDataState>({
    height: 90,
    type: "line",
    options: {
      colors: ["#58BBC2", "#58BBC2"],
    },
    series: [],
  });
  const theme = useTheme();

  const [year, setYear] = useState<number | null>(null);
  const [amount, setAmount] = useState<string | null>(null);

  const initialDate: Date = startOfYear(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedYear, setSelectedYear] = useState<number>(getYear(initialDate));


  const employee_id = authService.getEmployeeId();
  const parsedEmployeeId = parseInt((employee_id?.toString() || "0"), 10);

  function formatAmount(amount: number): string {
    let formattedAmount = Number(amount).toFixed(2);
    return formattedAmount;
  }


  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleDateChange = (date: Date | null): void => {
    if (date) {
      setSelectedDate(date);
      setSelectedYear(getYear(date));
    }
  };

  const fetchYearlyExpenses = async (selectedYear: number): Promise<void> => {
    const employee_id = parsedEmployeeId;

    FetchMonthWiseTotalExpenseData((data: { type: string; series: any[]; options: ApexOptions }) => {
      setChartData((prev) => ({
        ...prev,
        ...data,
        type: data.type as ChartDataState["type"], 
      }));
    }, selectedYear.toString());

    try {
      const response = await GetYearlyExpense(employee_id, selectedYear);

      if (!response) {
        throw new Error("Failed to fetch yearly expenses. Response is null.");
      }

      const data: { year: number; amount: number } = await response.data;

      const yearValue = data.year;
      const amountValue = data.amount;

      setYear(yearValue);
      const receivedAmount = !isNaN(amountValue)
        ? formatAmount(amountValue)
        : "0.00";
      setAmount(receivedAmount);
    } catch (error) {
      console.error("Error fetching year and amount:", error);
    }
  };

  useEffect(() => {
    fetchYearlyExpenses(selectedYear);
  }, [selectedYear]);


  return (
    <>
      {isLoading ? (
        <EarningCard />
      ) : (
        <MainCard
          border={false}
          content={false}
          sx={{
            padding: '10px',
            height: {
              xs: '200px', 
              sm: '220px',  
              md: '240px',  
              lg: '300px',  
              xl: '300px'   
            }
          }}
        >
          <Box>
            <Grid container direction="row" spacing={1}>
              <Grid item xs={12} sm={6} md={6} lg={6}>
                <Grid item xs={12} sm={12} md={12} lg={12}>
                  <Typography
                    variant="body1"
                    style={{
                      color: "#5e35b1",
                      fontWeight: "bold",
                    }}
                  >
                    Monthly Expense Trend
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12}>
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: "left",
                      color: "#5e35b1",
                      mb: 0.75,
                      fontWeight: "bold",
                    }}
                  >
                    Expense{" "}
                    {selectedDate ? `(${getYear(selectedDate)})` : ""} - {amount}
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
                  justifyContent: isMobile ? "flex-start" : "flex-end",
                }}
              >
                <Tooltip title="Indicative & Under Construction">

                  <CustomDatePicker
                    label="Select Year"
                    value={selectedDate}
                    onChange={handleDateChange}
                    format="yyyy"
                    views={["year"]}
                    openTo="year"
                    required
                  />
                </Tooltip>
              </Grid>
            </Grid>
            <Grid item sx={{ mb: 0.75 }}>
              <Grid container alignItems="center">
                <Grid item xs={6}>
                  <Grid container alignItems="center"></Grid>
                </Grid>
                <Grid item xs={12}>
                  <Chart {...chartData} />
                </Grid>
              </Grid>
            </Grid>
          </Box>
        </MainCard>
      )}
    </>
  );
};

export default MonthWiseTotalExpense;