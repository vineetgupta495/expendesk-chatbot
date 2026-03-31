
import React, { useState, useEffect } from "react";

import {
    IconButton,
    Badge,
    Tooltip,
    Typography,
    Box
} from "@mui/material";

import CommentIcon from "@mui/icons-material/Comment";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import LoadingBackdrop from "../../../components/Loader/Loader";
import { GetQueryVoucherList } from "../../../server/api/GetQueryList";
import { authService } from "../../../services/api";
import { useTheme } from "@mui/material/styles";
import VoucherDetails from "../../../pages/Dashboard/components/VoucherDetails";
import { useTranslation } from "react-i18next";


const SentBack: React.FC = () => {

    const theme = useTheme();
    const { t } = useTranslation();

    const [badgeCount, setBadgeCount] = useState(0);
    const [openVoucherDialog, setOpenVoucherDialog] = useState(false);
    const [voucherData, setVoucherData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [fromSentBack, setFromSentBack] = useState(false);

    // blinking message state
    const [showBlinkMessage, setShowBlinkMessage] = useState(false);
    const [hasUserClicked, setHasUserClicked] = useState(false);


    // Get distinct voucher count
    const getDistinctVoucherCount = (data: any) => {

        if (!data || !Array.isArray(data)) {
            setBadgeCount(0);
            return;
        }

        const voucherIds = data.flatMap(
            (task: { queries: { voucher_id: any }[] }) =>
                (task.queries || [])
                    .map((query) => query.voucher_id)
                    .filter((id) => id != null)
        );

        const uniqueVoucherIds = [...new Set(voucherIds)];

        setBadgeCount(uniqueVoucherIds.length);
    };


    // Fetch data
    const fetchVoucherQueryData = async () => {

        try {

            setLoading(true);

            const employeeId = Number.parseInt(
                authService.getEmployeeId()?.toString() || "0",
                10
            );

            const response = await GetQueryVoucherList({
                employee_id: employeeId.toString(),
                is_trip: null
            });

            const data = response.data || [];

            setVoucherData([...data]);

            getDistinctVoucherCount(data);

            return true;

        } catch (error) {

            console.error(error);

            setBadgeCount(0);
            setVoucherData([]);

            return false;

        } finally {

            setLoading(false);

        }

    };


    // open dialog
    const handleOpenDialog = () => {

        if (badgeCount === 0) return;

        setHasUserClicked(true);     // stop showing blinking message
        setShowBlinkMessage(false);

        setFromSentBack(true);
        setOpenVoucherDialog(true);
    };


    // close dialog
    const handleCloseDialog = () => {

        setOpenVoucherDialog(false);
        setFromSentBack(false);

    };


    // initial load
    useEffect(() => {

        fetchVoucherQueryData();

    }, []);


    // blinking message logic (30 seconds)
    useEffect(() => {

        if (badgeCount > 0 && !hasUserClicked) {

            setShowBlinkMessage(true);

            const timer = setTimeout(() => {

                setShowBlinkMessage(false);

            }, 30000);

            return () => clearTimeout(timer);
        }

    }, [badgeCount, hasUserClicked]);


    // close dialog if no data
    useEffect(() => {

        if (openVoucherDialog && voucherData.length === 0) {

            handleCloseDialog();

        }

    }, [voucherData.length, openVoucherDialog]);


    return (

        <>

            {/* Blinking animation */}
            <style>
                {`
                @keyframes blinkAnimation {
                    0% { opacity: 1; }
                    50% { opacity: 0; }
                    100% { opacity: 1; }
                }
                `}
            </style>


            {/* Message + Icon */}
            <Box display="flex" alignItems="center" gap={1}>

                {/* blinking red message */}
                {showBlinkMessage && (
                    <Typography
                        sx={{
                            color: "red",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            animation: "blinkAnimation 1s infinite",
                            whiteSpace: "nowrap",
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5
                        }}
                    >
                        You have {badgeCount} pending queried voucher{badgeCount > 1 ? "s" : ""}, click here to review

                        <ArrowForwardIcon
                            sx={{
                                fontSize: "16px",
                                animation: "arrowMove 0.8s infinite alternate"
                            }}
                        />
                    </Typography>

                )}


                {/* icon */}
                <Tooltip
                    title={
                        badgeCount === 0
                            ? t("common.Nosentbackvouchers")
                            : t("common.Viewsentbackvouchers")
                    }
                >
                    <span>

                        <IconButton
                            onClick={handleOpenDialog}
                            disabled={badgeCount === 0}
                        >

                            <Badge
                                badgeContent={badgeCount}
                                color="primary"
                                overlap="circular"
                            >

                                <CommentIcon sx={{ color: "black" }} />

                            </Badge>

                        </IconButton>

                    </span>

                </Tooltip>

            </Box>



            {/* Dialog */}
            <CustomDialog

                open={openVoucherDialog}

                onClose={handleCloseDialog}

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

                    voucherData.length > 0
                        ? (
                            <VoucherDetails
                                status="sent back"
                                data={voucherData}
                                fromSentBack={fromSentBack}
                                fetchVoucherQueryData={fetchVoucherQueryData}
                            />
                        )
                        : (
                            <LoadingBackdrop open={loading} />
                        )

                }

            />

        </>

    );

};

export default SentBack;
