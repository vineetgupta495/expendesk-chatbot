import { Box, Button } from "@mui/material";
import { useState, useEffect } from "react";
import { Download } from "@mui/icons-material";
import LoginActivityFilter from "./LoginActivityFilter";
import LoginActivityTable from "./LoginActivityTable";
import ActionButton from "../../Expense/Reports/ActionButtons";
import { exportLoginDurationToPDF } from "./utils/exportLoginDurationUtils";
import { PostTenantLoginDuration } from "../../../server/api/postTenantLoginDuration";

export interface LoginActivity {
  id?: number;
  tenantCode: string;
  userName: string;
  email: string;
  loginTime: string;
  logoutTime: string;
  duration: string;
}

const TenantLoginDurationList = () => {
  const [data, setData] = useState<Record<string, LoginActivity[]>>({});
  const [totals, setTotals] = useState<Record<string, string>>({});
  const [filters, setFilters] = useState<any>(null);

  const handleBack = () => {
    window.history.back();
  };

  const handleSearch = async (filterData: any = {}) => {
    try {
      setFilters(filterData);

      const payload = {
        tenant_code: filterData?.tenantCode || null,
        from_date: filterData?.fromDate || null,
        to_date: filterData?.toDate || null,
      };

      const res = await PostTenantLoginDuration(payload);

      const grouped: Record<string, LoginActivity[]> = {};
      const totalSeconds: Record<string, number> = {};

      res.data.forEach((item: any, index: number) => {
        const tenant = item.tenant_code;

        if (!grouped[tenant]) {
          grouped[tenant] = [];
          totalSeconds[tenant] = 0;
        }

        const duration = item.duration || "00:00:00";
        const [h, m, s] = duration.split(":").map(Number);

        totalSeconds[tenant] += h * 3600 + m * 60 + s;

        grouped[tenant].push({
          id: index + 1,
          tenantCode: tenant,
          userName: item.user_name,
          email: item.email,
          loginTime: item.login_time,
          logoutTime: item.logout_time,
          duration,
        });
      });

      const formattedTotals: Record<string, string> = {};

      Object.keys(totalSeconds).forEach((tenant) => {
        const sec = totalSeconds[tenant];

        const h = String(Math.floor(sec / 3600)).padStart(2, "0");
        const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
        const s = String(sec % 60).padStart(2, "0");

        formattedTotals[tenant] = `${h}:${m}:${s}`;
      });

      setData(grouped);
      setTotals(formattedTotals);
    } catch (error) {
      console.error("Error fetching login activity", error);
    }
  };

  // Load data on page load
  useEffect(() => {
    handleSearch({
      tenantCode: "",
      fromDate: "",
      toDate: "",
    });
  }, []);

  const formatExportData = () => {
    let rows: any[] = [];

    Object.keys(data).forEach((tenant) => {
      data[tenant].forEach((row) => {
        rows.push({
          tenantCode: row.tenantCode,
          userName: row.userName,
          email: row.email,
          loginTime: row.loginTime,
          logoutTime: row.logoutTime || "N/A",
          duration: row.duration || "00:00:00",
        });
      });
    });

    return rows;
  };

  const getFilterSummary = () => ({
    "Tenant Code": filters?.tenantCode || "All",
    "From Date": filters?.fromDate || "All",
    "To Date": filters?.toDate || "All",
  });

  return (
    <>
      <Box>
        <LoginActivityFilter onSearch={handleSearch} />

        {Object.keys(data).length === 0 ? (
          <Box
            sx={{
              mt: 3,
              border: "1px dashed #cfcfcf",
              borderRadius: 2,
              height: 350,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fafafa",
            }}
          >
            <Box
              sx={{
                fontSize: 18,
                fontWeight: 600,
                color: "#333",
              }}
            >
              No Login Activity Found
            </Box>
          </Box>
        ) : (
          Object.keys(data).map((tenant) => (
            <Box key={tenant} mb={4}>

              {/* Tenant Header Row */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontWeight: 600,
                  fontSize: 18,
                  color: "primary.main",
                  mb: 1,
                }}
              >
                <Box>Tenant: {tenant}</Box>

                <Box
                  sx={{
                    fontWeight: 700,
                    color: "secondary.main",
                  }}
                >
                  TOTAL TIME: {totals[tenant]}
                </Box>
              </Box>

              <LoginActivityTable data={data[tenant]} />
            </Box>
          ))
        )}
      </Box>

      <Box mt={2} display="flex" justifyContent="flex-end" gap={1}>
        <ActionButton onClick={handleBack} />

        <Button
          variant="outlined"
          startIcon={<Download />}
          disabled={Object.keys(data).length === 0}
          size="small"
          onClick={() => {
            const now = new Date();

            const formattedDateTime = `${now.getFullYear()}-${String(
              now.getMonth() + 1
            ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(
              now.getHours()
            ).padStart(2, "0")}-${String(now.getMinutes()).padStart(2, "0")}-${String(
              now.getSeconds()
            ).padStart(2, "0")}`;

            exportLoginDurationToPDF(
              formatExportData(),
              getFilterSummary(),
              `Tenant_Login_Duration_Report_${formattedDateTime}`
            );
          }}
        >
          Export to PDF
        </Button>
      </Box>
    </>
  );
};

export default TenantLoginDurationList;