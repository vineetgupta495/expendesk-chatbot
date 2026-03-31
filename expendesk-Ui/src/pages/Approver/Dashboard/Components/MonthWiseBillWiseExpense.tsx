import React, { useState } from "react";
import ApexCharts from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import {
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
  Grid,
  Tooltip,
} from "@mui/material";
import CustomDatePicker from "../../../../components/InputFields/InputDateField";
import { getYear, startOfYear } from "date-fns";

const data = {
  categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", " Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  approved: [85, 92, 78, 88, 94, 87, 90, 95, 89, 91, 93, 96],
  rejected: [15, 8, 22, 12, 6, 13, 10, 5, 11, 9, 7, 4]
};

export const ApprovalRateChart = () => {
  const theme = useTheme();
  const initialDate: Date = startOfYear(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedYear, setSelectedYear] = useState<number>(getYear(initialDate));

  const handleDateChange = (date: Date | null): void => {
    if (date) {
      setSelectedDate(date);
      setSelectedYear(getYear(date));
    }
  };

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: false,
      toolbar: { show: false },
    },
    colors: [theme.palette.success.main, theme.palette.error.main],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "70%",
        borderRadius: 4,
      },
    },
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: data.categories,
      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },
    yaxis: {
      labels: {
        formatter: (val: number) => `${val}%`,
      },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val}%`,
      },
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
    },
    grid: {
      strokeDashArray: 4,
    },
  };

  const series = [
    {
      name: "Approved",
      data: data.approved,
    },
    {
      name: "Rejected",
      data: data.rejected,
    },
  ];

  return (
    <Card elevation={1} sx={{ borderRadius: 2 }}>
      <CardContent>
        <Box >
          <Grid container direction="row" spacing={1}>
            <Grid item xs={12} sm={6} md={6} lg={6}>
              <Grid item xs={12} sm={12} md={12} lg={12}>
                <Typography variant="body1" fontWeight={600} color="#5e35b1">
                  Approval Rates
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

          <ApexCharts
            options={chartOptions}
            series={series}
            type="bar"
            height={220}
          />
        </Box>
      </CardContent>
    </Card >
  );
};
