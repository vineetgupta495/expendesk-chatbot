import React, { useState } from 'react';
import { Box, Button, ThemeProvider, CircularProgress } from '@mui/material';
import CustomDialog from '../../../../components/Dialog/CustomDialog';
import DataGridTable from '../../../../components/DataGridaTable/DataGridTable';
import theme_for_grid from '../../../../components/DataGridaTable/GridTheme';
import { Trip } from '../../../../intefaces/TripListInterface';
import { GridColDef, GridRowParams } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { parseDDMMYYYY, formatToDD_MM_YYYY } from '../../../../components/formatDate';
import { parseInitialDate } from '../../../../components/utis/dateParsingmethod';
import { useTranslation } from 'react-i18next';
import { PostSubmitterReport } from '../../../../server/api/postSubmitterReport';
import VoucherTable from "../../../Approver/Reports/InvoiceData/ExpenseList";
import LoadingBackdrop from '../../../../components/Loader/Loader';
import { postVoucherwiseApproverReport } from '../../../../server/api/postVoucherwiseApproverReport';

const ChooseTripDialog = ({
    open,
    onClose,
    trips,
    titleColor,
    originalStatus,
    loginEmployeeId
}: {
    open: boolean;
    onClose: () => void;
    trips: Trip[];
    titleColor: string;
    originalStatus?: string;
    loginEmployeeId?: number;
}) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    // 👇 State for voucher modal
    const [voucherModalOpen, setVoucherModalOpen] = useState(false);
    const [voucherDataList, setVoucherDataList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState<{ type: string; message: string } | null>(null);

    const columns: GridColDef[] = [
        { field: "trip_id", headerName: t("expenseSelector.trip.table.TableTripId"), width: 80 },
        {
            field: "trip_name",
            headerName: t("expenseSelector.trip.table.TableTripName"),
            width: 200,
            renderCell: (params) => (
                <span
                    onClick={(e) => {
                        e.stopPropagation();
                        handleRowClick({ row: params.row } as GridRowParams);
                    }}
                    style={{
                        color: "#1976d2",
                        textDecoration: "underline",
                        cursor: "pointer"
                    }}
                >
                    {params.value}
                </span>
            )
        },
        {
            field: "from_date",
            headerName: t("common.FromDate"),
            width: 140,
            type: 'date',
            valueGetter: (_, row: Trip) => parseInitialDate(row.from_date),
            valueFormatter: (value: any) => value instanceof Date ? formatToDD_MM_YYYY(value) : value
        },
        {
            field: "to_date",
            headerName: t("common.ToDate"),
            width: 140,
            type: 'date',
            valueGetter: (_, row: Trip) => parseInitialDate(row.to_date),
            valueFormatter: (value: any) => value instanceof Date ? formatToDD_MM_YYYY(value) : value
        }
    ];
    const fromStatuscard =true;
    const handleRowClick = async (params: GridRowParams) => {
        console.log("Selected Trip ID:", params.row);

        // 👇 For "Partially Approved" status, call API and open voucher modal
        if (originalStatus === "Partially Approved" || originalStatus === "Approved" || originalStatus === "Rejected" || originalStatus === "In Workflow") {
            try {
                setLoading(true);

                // Prepare payload
                const payload = {
                    isReviewed: null,
                    isTrip: true,
                    voucher_status: null,
                    invoice_start_date: null,
                    invoice_end_date: new Date().toISOString().split('T')[0],
                    invoice_type: null,
                    employee_id: null,
                    login_employee_id: loginEmployeeId || 4,
                    trip_id: params.row.trip_id
                };

                const response = await postVoucherwiseApproverReport(payload);
                setVoucherDataList(response.data || []);

                setVoucherModalOpen(true);

            } catch (error) {
                setAlert({
                    type: "error",
                    message: "Failed to fetch voucher data. Please try again."
                });
            } finally {
                setLoading(false);
            }
            return;
        }

        // 👇 For other statuses, navigate to pending list
        const tripId = params.row.trip_id;
        console.log("Selected Trip ID:", tripId);
        onClose();
        navigate('/Approverdashboard/approver/pending-list', {
            state: { trip_id: tripId }
        });
    };

    const handleRefresh = async () => {
        console.log("Refreshing voucher data...");
        // Implement refresh logic if needed
    };

    const handleVoucherModalClose = () => {
        // 👇 Just close the voucher modal, first modal stays open
        setVoucherModalOpen(false);
        setVoucherDataList([]);
    };

    return (
        <>
            {/* First Modal - Trip Selection Dialog */}
            <CustomDialog
                open={open}
                onClose={onClose}
                title={<span style={{ color: titleColor }}>{t("common.ChooseTrips")}</span>}
                content={
                    <ThemeProvider theme={theme_for_grid}>
                        <Box sx={{ height: 300, width: '100%', position: 'relative' }}>
                            <LoadingBackdrop open={loading} />
                            <DataGridTable
                                rows={[...trips].sort((a, b) => b.trip_id - a.trip_id)}
                                columns={columns}
                                sx={{ height: '100%' }}
                                onRowClick={handleRowClick}
                                disableRowSelectionOnClick={false}
                            />
                        </Box>
                    </ThemeProvider>
                }
                actions={
                    <Button onClick={onClose} variant="contained" color="primary">
                        {t("common.Close")}
                    </Button>
                }
            />

            {/* Second Modal - Voucher Modal */}
            <CustomDialog
                open={voucherModalOpen}
                onClose={handleVoucherModalClose}
                title={
                    <span style={{ color: titleColor }}>
                        {originalStatus ? `${originalStatus} Trip Details` : "Vouchers"}
                    </span>
                }
                content={
                    <Box sx={{ width: '100%', minHeight: 400 }}>
                        <VoucherTable
                            data={voucherDataList}
                            onRefreshNeeded={handleRefresh}
                            onAlert={(type, message) => setAlert({ type, message })}
                            fromStatuscard={fromStatuscard}
                        />
                    </Box>
                }
                actions={
                    <Button onClick={handleVoucherModalClose} variant="contained" color="primary">
                        {t("common.Close")}
                    </Button>
                }
                maxWidth="md"
                fullWidth
            />
        </>
    );
};

export default ChooseTripDialog;