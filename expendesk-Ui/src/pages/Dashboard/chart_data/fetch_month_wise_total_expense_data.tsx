import { authService } from "../../../services/api";
import { GetMonthwiseExpense } from "../../../server/api/getMonthwiseExpense";

interface MonthWiseReport {
  month: string;
  amount: number;
}

interface ApiResponse {
  month_wise_report: MonthWiseReport[];
}

interface ChartData {
  type: string;
  height: number;
  options: {
    chart: {
      sparkline: {
        enabled: boolean;
      };
    };
    xaxis: {
      categories: string[];
    };
    dataLabels: {
      enabled: boolean;
    };
    stroke: {
      curve: "smooth" | "straight" | "stepline" | "linestep" | "monotoneCubic";
      width: number;
    };
    yaxis: {
      min: number;
    };
  };
  series: {
    name: string;
    data: number[];
  }[];
}


const FetchMonthWiseTotalExpenseData = async (
  setChartData: (data: ChartData) => void,
  selectedYear: string
): Promise<void> => {


  const employeeId = authService.getEmployeeId();
  const parsedEmployeeId = parseInt((employeeId?.toString() || "0"), 10);
  const employee_id = parsedEmployeeId;

  try {
    const response = await GetMonthwiseExpense(employee_id, selectedYear);

    if (!response) {
      throw new Error("Network response was not ok");
    }

    const data: ApiResponse = await response.data;
    const totalMonthWiseExpenses = data.month_wise_report;

    const newChartData: ChartData = {
      type: "line",
      height: 220,
      options: {
        chart: {
          sparkline: {
            enabled: false,
          },
        },
        xaxis: {
          categories: totalMonthWiseExpenses.map((report) => report.month),
        },
        dataLabels: {
          enabled: false,
        },
        stroke: {
          curve: "smooth",
          width: 3,
        },
        yaxis: {
          min: 0,
        },
      },
      series: [
        {
          name: "Expenses",
          data: totalMonthWiseExpenses.map((report) => report.amount),
        },
      ],
    };

    setChartData(newChartData);
  } catch (error) {
    console.error("There was a problem with the fetch operation:", error);
  }
};

export default FetchMonthWiseTotalExpenseData;