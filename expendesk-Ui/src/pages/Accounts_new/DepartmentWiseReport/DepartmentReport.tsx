import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PostDeparmentWiseReport } from "../../../server/api/postDeparmentWiseReport";
import { PostAllVouchersList } from "../../../server/api/postAllVouchersList";
import { DepartmentVoucherReport } from "./DepartmentReporttype";
import InvoiceDetailCard from "../../../components/invoicedetails/InvoiceDetails/InvoiceDetailCard";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import NavigationComponent from "../../../components/InvoiceTypeHandler/NavigationComponent";
import DepartmentFilterPanel from "./DepartmentFilterPanel";
import DepartmentAccordion from "./DepartmentAccordion";

export default function DepartmentReport() {

    const [data, setData] = useState<DepartmentVoucherReport[]>([]);
    const [loading, setLoading] = useState(false);

    const [voucherDetails, setVoucherDetails] = useState<any[]>([]);
    const [voucherLoading, setVoucherLoading] = useState(false);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [vouchers, setVouchers] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
    const getDefaultDateFilters = () => {
        const today = new Date();
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(today.getMonth() - 1);

        const formatDateToYMD = (date: Date): string => {
            return date.toLocaleDateString('en-CA'); // yyyy-mm-dd
        };

        return {
            from_date: formatDateToYMD(oneMonthAgo),
            to_date: formatDateToYMD(today)
        };
    };
    const [filters, setFilters] = useState({
        department_id: 0,
        // from_date: null,
        // to_date: null
        ...getDefaultDateFilters()
    });

    const { t } = useTranslation();

    const handleNext = () => {
        if (currentIndex < vouchers.length - 1) {
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);
            setSelectedVoucher(vouchers[nextIndex]);
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            const prevIndex = currentIndex - 1;
            setCurrentIndex(prevIndex);
            setSelectedVoucher(vouchers[prevIndex]);
        }
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setVouchers([]);
        setCurrentIndex(0);
        setSelectedVoucher(null);
    };

    const handleFilterChange = (field: string, value: any) => {
        setFilters((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSearch = () => {
        fetchReport();
    };

    const handleClear = () => {

        const cleared = {
            department_id: 0,
            // from_date: null,
            // to_date: null
            ...getDefaultDateFilters()
        };

        setFilters(cleared);

        fetchReport(cleared);   // 👈 use cleared values immediately
    };

    const fetchReport = async (customFilters = filters) => {

        setLoading(true);

        try {

            const payload = {
                department_id: customFilters.department_id || null,
                start_date: customFilters.from_date || null,
                end_date: customFilters.to_date || null
            };

            const response = await PostDeparmentWiseReport(payload);

            if (response?.data) {
                setData(response.data);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchVouchers = async (voucherIds: number[]) => {

        try {

            setVoucherLoading(true);

            const payload = {
                voucher_ids: voucherIds
            };

            const result = await PostAllVouchersList(payload);

            const vouchers = result.data || [];

            setVoucherDetails(vouchers);
            setVouchers(vouchers);

            if (vouchers.length > 0) {
                setCurrentIndex(0);
                setSelectedVoucher(vouchers[0]);
            }

            setDialogOpen(true);

        } catch (error) {

            console.error("Error fetching vouchers:", error);

        } finally {

            setVoucherLoading(false);

        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" mt={6}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box p={2}>
            <DepartmentFilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
                onSearch={handleSearch}
                onClear={handleClear}
            />

            {data.map((department) => (

                <DepartmentAccordion
                    key={department.department_id}
                    department={department}
                    fetchVouchers={fetchVouchers}
                />

            ))}

            <CustomDialog
                open={dialogOpen}
                showCloseIcon={true}
                onClose={handleCloseDialog}
                title={t("common.VoucherDetails")}
                content={
                    selectedVoucher ? (
                        <>

                            <Box
                                display="flex"
                                justifyContent="space-between"
                                alignItems="center"
                                mb={1}
                            >
                                {/* Navigation */}
                                <NavigationComponent
                                    currentIndex={currentIndex}
                                    totalItems={vouchers.length}
                                    onNext={handleNext}
                                    onPrevious={handlePrevious}
                                />

                                {/* Approved Info */}
                                <Box display="flex" gap={1} alignItems="center">

                                    {selectedVoucher?.approved_by && (
                                        <Typography fontSize={14} color="primary.dark">
                                            Approved by <b>{selectedVoucher.approved_by}</b>
                                        </Typography>
                                    )}

                                    {selectedVoucher?.updated_on && (
                                        <Typography fontSize={14} color="primary.dark">
                                            On <b>{new Date(selectedVoucher.updated_on)
                                                .toLocaleDateString("en-GB")
                                                .replace(/\//g, "-")}</b>
                                        </Typography>
                                    )}

                                </Box>
                            </Box>
                            <InvoiceDetailCard
                                selectedRow={selectedVoucher}
                                is_report={true}
                                originalData={voucherDetails}

                            />


                        </>
                    ) : null
                }
                actions={null}
                maxWidth="xl"
                fullWidth
            />

        </Box>
    );
}