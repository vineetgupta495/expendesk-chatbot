import { useState } from "react";
import { Card, CardContent, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { authService } from "../../../services/api";
import { GetDraftTrip } from "../../../server/api/getDraftTrip";
import { GetSubmittedTrip } from "../../../server/api/getSubmittedTrip";
import { Trip } from "../../../intefaces/TripListInterface";
import { useNavigate } from "react-router-dom";
import StatusCardHeader from "./StatusCardHeader";
import StatusCardContent from "./StatusCardContent";
import ChooseTripDialog from "./ChooseTripDialog";
import { getStatusIconAndColor } from "../../../components/Dashboard/statusColour";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import VoucherDetails from "./VoucherDetails";
import { GetQueryVoucherList } from "../../../server/api/GetQueryList";
import LoadingBackdrop from "../../../components/Loader/Loader";
import { useTranslation } from "react-i18next";

interface Status {
  status: string;
  trip?: number;
  voucher: number;
  amount: number;
  expense_status?: string;
}

const StatusCard = ({
  status,
  isTrip,
  originalStatus,
}: {
  status: Status;
  isTrip: boolean;
  originalStatus?: string;
}) => {
  const theme = useTheme();
  const statusKey = originalStatus || status.status;
  const { icon, color, gradient } = getStatusIconAndColor(statusKey, theme);
  console.log("status", status.status);
  const { t } = useTranslation();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [voucherData, setVoucherData] = useState<any>(null);
  const [openVoucherDialog, setOpenVoucherDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fromSentBack, setFromSentBack] = useState(false);
  const navigate = useNavigate();
console.log("trips**",trips)
  const fetchDraftTripData = async () => {
    try {
      const employeeId = parseInt(
        authService.getEmployeeId()?.toString() || "0",
        10,
      );
      const response = await GetDraftTrip(employeeId);
      console.log("the draft trip response", response);
      if (!response) throw new Error("Network response was not ok");

      const data = await response.data;
      // ✅ If no data, do NOT open dialog
      if (data.length === 0) {
        setTrips([]);
        setOpenDialog(false);
        setOpenVoucherDialog(false);
        return;
      }
      const rearrangedProducts: Trip[] = data.map(
        (product: any, index: number) => ({
          ...product,
          id: index + 1,
        }),
      );
console.log("rearrangedProducts",rearrangedProducts)
      setTrips(rearrangedProducts);
      setOpenDialog(true);
    } catch (error) {
      console.error("Error fetching data:", error);
      setOpenDialog(false);
    }
  };

  const fetchSubmittedTripData = async () => {
    try {
      const employeeId = parseInt(
        authService.getEmployeeId()?.toString() || "0",
        10,
      );
      const response = await GetSubmittedTrip(employeeId);
      if (!response) throw new Error("Network response was not ok");

      const data = await response.data;
      // ✅ If no data, do NOT open dialog
      if (data.length === 0) {
        setTrips([]);
        setOpenDialog(false);
        return;
      }

      const rearrangedProducts: Trip[] = data.map(
        (product: any, index: number) => ({
          ...product,
          id: index + 1,
        }),
      );

      setTrips(rearrangedProducts);
      setOpenDialog(true);
    } catch (error) {
      console.error("Error fetching data:", error);
      setOpenDialog(false);
    }
  };
  const fetchVoucherQueryData = async () => {
    try {
      setLoading(true);
      const employeeId = parseInt(
        authService.getEmployeeId()?.toString() || "0",
        10,
      );
      const response = await GetQueryVoucherList({
        employee_id: employeeId.toString(),
        // is_trip: false
        is_trip: isTrip,
      });

      const data = await response.data;
      // ✅ If no data, do NOT open dialog
      if (data.length === 0) {
        setVoucherData([]);
        setOpenDialog(false);
        return;
      }
      console.log("Fetched voucher query data:", data);
      setVoucherData(data);
      setOpenVoucherDialog(true);
      return true;
    } catch (error) {
      console.error("Error loading voucher dialog data:", error);
      setOpenVoucherDialog(false);
      return false;
    } finally {
      setOpenVoucherDialog(false);
      setLoading(false);
    }
  };

  const handleVoucherDialogOpen = async () => {
    setFromSentBack(true);
    const success = await fetchVoucherQueryData();
    if (success) {
      setOpenVoucherDialog(true);
    }
  };
  const formatDate = (date: Date): string =>
    `${date.getDate().toString().padStart(2, "0")}-${(date.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${date.getFullYear()}`;

  const today = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);

  const handleTripClick = () => {
    console.log("trip status", status.expense_status);
    if (status.expense_status === "D") {
      fetchDraftTripData();
    }
    if (status.expense_status === "S") {
      fetchSubmittedTripData();
    } else if (status.expense_status === "W") {
      const state = {
        isReviewed: true,
        isTrip: true,
        invoice_no: null,
        voucher_status: "S",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    } else if (status.expense_status === "A") {
      const state = {
        isReviewed: true,
        isTrip: true,
        invoice_no: null,
        voucher_status: "A",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    } else if (status.expense_status === "R") {
      const state = {
        isReviewed: true,
        isTrip: true,
        invoice_no: null,
        voucher_status: "R",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    }
  };

  const handleVoucherClick = () => {
    console.log("voucher status", status.expense_status);

    const selectedVoucherData = {
      ...status,
    };
    if (status.expense_status === "D") {
      navigate("/dashboard/expense/drafts", {
        state: {
          trip_type: "non-trip",
          from_dashboard: "Y",
          ...status,
        },
      });
    } else if (status.expense_status === "W") {
      const state = {
        isReviewed: true,
        isTrip: false,
        invoice_no: null,
        voucher_status: "S",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    } else if (status.expense_status === "A") {
      const state = {
        isReviewed: true,
        isTrip: false,
        invoice_no: null,
        voucher_status: "A",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    } else if (status.expense_status === "R") {
      const state = {
        isReviewed: true,
        isTrip: false,
        invoice_no: null,
        voucher_status: "R",
        invoice_start_date: formatDate(oneMonthAgo),
        invoice_end_date: formatDate(new Date()),
        invoice_type: null,
        employee_id: 1,
      };
      navigate("/dashboard/expense/reports", {
        state: state,
      });
    }
  };

  return (
    <Card
      variant="outlined"
      sx={{
        position: "relative",
        borderRadius: 4,
        border: "1px solid #e0e0e0",
        backgroundColor: "#fff",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
        transition: "all 0.2s ease",
        overflow: "hidden",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "5px",
          background: gradient,
        },
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <StatusCardHeader color={color} icon={icon} status={status.status} />

      <CardContent sx={{ px: 1, pb: 2, pt: 1 }}>
        <StatusCardContent
          isTrip={isTrip}
          status={status}
          onTripClick={handleTripClick}
          onClickVoucher={handleVoucherDialogOpen}
          onVoucherClick={handleVoucherClick}
          color={color}
        />

        {/* Dialogs */}
        <CustomDialog
          open={openVoucherDialog}
          onClose={() => setOpenVoucherDialog(false)}
          showCloseIcon
          title={
            <>
              <Typography variant="h5" fontWeight="bold">
                {t("VoucherQuerDialog.title")}
              </Typography>
              <Typography variant="body2" mt={0.5}>
                {t("VoucherQuerDialog.subTitle")}
              </Typography>
            </>
          }
          fullWidth
          fullScreen
          maxWidth="sm"
          titleBarColor={`linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`}
          content={
            voucherData ? (
              <VoucherDetails
                status={status}
                data={voucherData}
                fromSentBack={fromSentBack}
                fetchVoucherQueryData={fetchVoucherQueryData}
              />
            ) : (
              <LoadingBackdrop open={loading} />
            )
          }
        />

        <ChooseTripDialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          trips={trips}
          titleColor={theme.palette.primary.main}
        />
      </CardContent>
    </Card>
  );
};

export default StatusCard;
