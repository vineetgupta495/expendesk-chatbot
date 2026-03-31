import React, { useState, useEffect } from "react";
import { IconButton, Badge, Tooltip, Typography, Box } from "@mui/material";
import CommentIcon from "@mui/icons-material/Comment";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { useTheme } from "@mui/material/styles";
import VoucherDetailsApprover from "../../../pages/Dashboard/components/VoucherDetailsApprover";
import LoadingBackdrop from "../../../components/Loader/Loader";
import { authService } from "../../../services/api";
import { GetApproverQueriedVoucherList } from "../../../server/api/GetApproverQuerylist";
import { useTranslation } from "react-i18next";
import { QuizRounded } from "@mui/icons-material";
import { getStatusIconAndColor } from "../../../components/Dashboard/statusColour";
import {
  ApproverDashboardCardData,
  ApproverSummaryInterface,
  Voucher,
} from "../../../intefaces/ApproverSummaryInterface";
import { useNavigate } from "react-router-dom";
import { PostDashboardApproverSummary } from "../../../server/api/postDashboardApproverSummary";
import { Trip } from "../../../intefaces/TripListInterface";
import ChooseTripDialog from "../../../pages/Approver/Dashboard/Components/ChooseTripDialog";
import { useQuery } from "@tanstack/react-query";

const ApproverSentBack: React.FC = () => {

  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [badgeCount, setBadgeCount] = useState(0);
  const [openVoucherDialog, setOpenVoucherDialog] = useState(false);
  const [voucherData, setVoucherData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fromApproverSentBack, setFromApproverSentBack] = useState(false);

  const [trips, setTrips] = useState<Trip[]>([]);
  const [openDialog, setOpenDialog] = useState(false);

  // NEW blinking message states
  const [showBlinkMessage, setShowBlinkMessage] = useState(false);
  const [hasUserClicked, setHasUserClicked] = useState(false);


  const statusKey = "";
  const { icon, color, gradient } = getStatusIconAndColor(statusKey, theme);


  // animation styles
  const animationStyles = `
    @keyframes blinkAnimation {
      0% { opacity: 1; }
      50% { opacity: 0; }
      100% { opacity: 1; }
    }

    @keyframes arrowMove {
      from { transform: translateX(0px); }
      to { transform: translateX(5px); }
    }
  `;


  const getDistinctVoucherCount = (data: any[]) => {

    const voucherIds = data
      .map((query: any) => query.voucher?.voucher_id)
      .filter((id: any) => id != null);

    const uniqueVoucherIds = [...new Set(voucherIds)];

    setBadgeCount(uniqueVoucherIds.length);
  };


  const hasValidVouchers = (data: any[]) => {
    return data.some(
      (query: any) =>
        query.voucher && typeof query.voucher === "object"
    );
  };


  const fetchVoucherApproverQueryData = async (): Promise<void> => {

    try {

      setLoading(true);

      const employeeId = Number.parseInt(
        authService.getEmployeeId()?.toString() || "0",
        10
      );

      const response =
        await GetApproverQueriedVoucherList({
          employee_id: employeeId.toString(),
          is_trip: null,
        });

      const data = response.data || [];

      setVoucherData(data);

      getDistinctVoucherCount(data);

    } catch {

      setBadgeCount(0);
      setVoucherData([]);

    } finally {

      setLoading(false);

    }
  };


  // blinking logic
  useEffect(() => {

    if (badgeCount > 0 && !hasUserClicked) {

      setShowBlinkMessage(true);

      const timer = setTimeout(() => {

        setShowBlinkMessage(false);

      }, 30000);

      return () => clearTimeout(timer);
    }

  }, [badgeCount, hasUserClicked]);


  useEffect(() => {

    if (
      openVoucherDialog &&
      !hasValidVouchers(voucherData) &&
      !loading
    ) {
      handleCloseDialog();
    }

  }, [voucherData, openVoucherDialog, loading]);


  const handleOpenDialog = () => {

    if (badgeCount === 0) return;

    setHasUserClicked(true);
    setShowBlinkMessage(false);

    setFromApproverSentBack(true);
    setOpenVoucherDialog(true);

  };


  const handleCloseDialog = () => {

    setOpenVoucherDialog(false);
    setFromApproverSentBack(false);

  };


  useEffect(() => {

    fetchVoucherApproverQueryData();

    const handleApproverResubmit = () => {

      const isSuccess =
        localStorage.getItem(
          "approverResubmitSuccess"
        );

      if (isSuccess === "true") {

        fetchVoucherApproverQueryData();

        localStorage.removeItem(
          "approverResubmitSuccess"
        );
      }
    };

    window.addEventListener(
      "approverResubmitSuccess",
      handleApproverResubmit
    );

    return () =>
      window.removeEventListener(
        "approverResubmitSuccess",
        handleApproverResubmit
      );

  }, []);



  const transformData = (
    data: ApproverSummaryInterface
  ): ApproverDashboardCardData[] => {

    const calculateAmount = (
      vouchers: Voucher[]
    ) =>
      vouchers.reduce(
        (sum, voucher) =>
          sum + voucher.voucher_amount,
        0
      );

    return [

      {
        status: "My Queries",
        trip: data.queried_requests_trip?.trip_count ?? 0,
        voucher:
          data.queried_requests_voucher.voucher_count,
        amount: calculateAmount(
          data.queried_requests_voucher.vouchers
        ),
        expense_status: "S",
        trips:
          data.queried_requests_trip?.trips ?? null,
      },

    ];
  };


  const handleTripClick = async () => {

    const selectedSubordinateId =
      localStorage.getItem(
        "selectedSubordinateId"
      );

    const payload = {

      is_trip: "Y",

      employee_id:
        parseInt(
          authService.getEmployeeId() || "0",
          10
        ),

      assigned_by_employee_id:
        selectedSubordinateId
          ? Number(selectedSubordinateId)
          : null,

      from_date: "1900-01-01",

      to_date: toDate,

    };

    const response =
      await PostDashboardApproverSummary(
        payload
      );

    const transformed =
      transformData(response.data);

    const myQueries =
      transformed.find(
        (item) =>
          item.status === "My Queries"
      );

    if (
      !myQueries?.trips ||
      myQueries.trips.length === 0
    ) {
      setOpenDialog(false);
      return;
    }

    setTrips(
      myQueries.trips.map(
        (trip: Trip) => ({
          id: trip.trip_id ?? "",
          ...trip,
        })
      )
    );

    setOpenDialog(true);
  };


  const selectedSubordinateId =
    localStorage.getItem(
      "selectedSubordinateId"
    );

const today = new Date();
const toDate = today.toISOString().split("T")[0];

const pastDate = new Date();
pastDate.setDate(today.getDate() - 30);
const fromDate = pastDate.toISOString().split("T")[0];

  const myQueriesQuery = useQuery({

    queryKey: [
      "myQueriesCount",
      selectedSubordinateId,
    ],

    queryFn: async () => {

      const payload = {

        is_trip: "Y",

        employee_id:
          parseInt(
            authService.getEmployeeId() ||
              "0",
            10
          ),

        assigned_by_employee_id:
          selectedSubordinateId
            ? Number(
                selectedSubordinateId
              )
            : null,

        from_date: fromDate,

        to_date: toDate,

      };

      const response =
        await PostDashboardApproverSummary(
          payload
        );

      const transformed =
        transformData(response.data);

      const myQueries =
        transformed.find(
          (item) =>
            item.status ===
            "My Queries"
        );

      return myQueries?.voucher ?? 0;
    },

  });


  const voucherCount =
    myQueriesQuery.data ?? 0;


  return (

    <>

      <style>{animationStyles}</style>


      {/* blinking message + icon */}
      <Box
        display="flex"
        alignItems="center"
        gap={0.5}
      >

        {showBlinkMessage && (

          <Typography
            sx={{
              color: "red",
              fontWeight: 600,
              fontSize: "0.8rem",
              animation:
                "blinkAnimation 1s infinite",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 0.3,
            }}
          >

             You have {badgeCount} pending queried voucher{badgeCount > 1 ? "s" : ""}, click here to review

            <ArrowForwardIcon
              sx={{
                fontSize: "14px",
                animation:
                  "arrowMove 0.8s infinite alternate",
              }}
            />

          </Typography>

        )}


        <Tooltip
          title={
            badgeCount === 0
              ? t(
                  "common.Nosentbackvouchers"
                )
              : t(
                  "common.Viewsentbackvouchers"
                )
          }
        >

          <span>

            <IconButton
              onClick={
                handleOpenDialog
              }
              disabled={
                badgeCount === 0
              }
            >

              <Badge
                badgeContent={
                  badgeCount
                }
                color="primary"
                overlap="circular"
              >

                <CommentIcon
                  sx={{
                    color: "black",
                  }}
                />

              </Badge>

            </IconButton>

          </span>

        </Tooltip>

      </Box>


      {/* my queries icon */}

      <Tooltip
        title={t("My Queries")}
      >

        <span>

          <IconButton
            onClick={
              handleTripClick
            }
          >

            <Badge
              badgeContent={
                voucherCount
              }
              color="primary"
              overlap="circular"
            >

              <QuizRounded
                sx={{
                  color: "black",
                }}
              />

            </Badge>

          </IconButton>

        </span>

      </Tooltip>


      {/* dialog */}

      <CustomDialog

        open={openVoucherDialog}

        onClose={handleCloseDialog}

        showCloseIcon

        title={
          <>
            <Typography
              variant="h5"
              fontWeight="bold"
            >
              {t(
                "VoucherQuerDialog.approverTitle"
              )}
            </Typography>

            <Typography
              variant="body2"
              mt={0.5}
            >
              {t(
                "VoucherQuerDialog.approversubTitle"
              )}
            </Typography>
          </>
        }

        fullWidth
        fullScreen
        maxWidth="sm"

        titleBarColor={`linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`}

        content={
          voucherData.length >
          0 ? (
            <VoucherDetailsApprover
              data={voucherData}
              fromApproverSentBack={
                fromApproverSentBack
              }
              fetchVoucherApproverQueryData={
                fetchVoucherApproverQueryData
              }
            />
          ) : (
            <LoadingBackdrop
              open={loading}
            />
          )
        }

      />


      <ChooseTripDialog

        open={openDialog}

        onClose={() =>
          setOpenDialog(false)
        }

        trips={trips}

        titleColor={
          theme.palette.primary.main
        }

      />

    </>

  );

};

export default ApproverSentBack;
