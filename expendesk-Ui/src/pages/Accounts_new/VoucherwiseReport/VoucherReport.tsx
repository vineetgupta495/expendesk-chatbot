import { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    CircularProgress,
} from '@mui/material';
import FilterPanel from '../shared/FilterPanel';
import { FilterCriteria } from '../types/types';
import { VoucherData } from './VoucherDatatype';
import VoucherReportHeader from './VoucherReportHeader';
import VoucherTable from './VoucherTable';
import { GetVoucherReport } from '../../../server/api/getVoucherReport';
import { GetVoucherById } from '../../../server/api/getVoucherById';
import InvoiceDetailCard from '../../../components/invoicedetails/InvoiceDetails/InvoiceDetailCard';
import CustomDialog from '../../../components/Dialog/CustomDialog';
import { PostFilteredVoucherReport } from '../../../server/api/postFilteredVoucherReport';
import { exportToExcel, exportToExcelAccounts, exportToPDF } from '../types/exportUtils';
import { statusMap } from '../../../config';
import { formatDate } from '../../../components/formatDate';

import { GetDuplicateVoucherById } from '../../../server/api/getDuplicateVoucherById';
import { useTranslation } from 'react-i18next';
import LoadingBackdrop from '../../../components/Loader/Loader';

export default function VoucherReport() {
    const { t } = useTranslation()
    const [selectedVoucher, setSelectedVoucher] = useState<VoucherData | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [duplicate, setDuplicate] = useState<boolean>(false);
    const [mockVoucherData, setMockVoucherData] = useState<VoucherData[]>([]);
    const [comparisonResult, setComparisonResult] = useState<any>(null);
    const [originalData, setOriginalData] = useState<any>(null);
    const getDefaultDateFilters = (): Partial<FilterCriteria> => {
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
 
    const [filters, setFilters] = useState<FilterCriteria>({
        employee_id: '',
        department_id: '',
        cost_id: '',
        project_id: '',
        ...getDefaultDateFilters(),
    });
 
 
    const handleFilterChange = (newFilters: FilterCriteria) => {
        setFilters(newFilters);
    };

    const handleExport = (format: 'excel' | 'pdf' | 'excel_accounts') => {
        if (!mockVoucherData || mockVoucherData.length === 0) return;

        const transformed = mockVoucherData.map((item) => {
            const total = item.total_amount ?? 0;
            const claimed = item.claimed_amount ?? 0;
            const approved = item.approved_amount ?? 0;

            return {
                employeeDetails: `${item.employee_name} (${item.employee_code})`,
                department: item.department_name,
                category: item.expense_type_name,
                image: item.has_image ? 'Yes' : 'No',
                tripName: item.trip_name,
                invoiceNo: item.invoice_no,
                invoiceDate: formatDate(item.invoice_date ?? ''),
                total: `${total}`,
                claimed: `${claimed}`,
                approved: `${approved}`,
                approvedBy: item.executed_by,
                status: statusMap[item.expense_status] ?? '',
            };
        });

        const filterSummary = {
            'Employee Name': filters.employee_name || 'All',
            'Department Name': filters.department_name || 'All',
            'From Date': formatDate(filters.from_date || 'Not specified'),
            'To Date': formatDate(filters.to_date || 'Not specified'),
            'Expense Status': filters.status_label || 'All',
        };

        if (format === 'excel') {
            exportToExcel(transformed, filterSummary);
        } else if (format === 'pdf') {
            exportToPDF(transformed, filterSummary);
        } else if (format === 'excel_accounts') {
            // ✅ Pass raw API data directly — no transformation needed
            exportToExcelAccounts(mockVoucherData);
        }
    };
 
 
    const handleViewVoucher = async (voucher: VoucherData) => {
        console.log("voucher", voucher)
        try {
            const response = await GetVoucherById(voucher.voucher_id);
            const compResult = response?.data?.comparison_result;
            const originalData = response?.data?.original_voucher;
            setOriginalData(originalData);
            setComparisonResult(compResult);
 
            if (response?.data) {
                 const voucher = response.data.voucher;
                setSelectedVoucher(voucher);
                setDialogOpen(true);
 
            }
            const duplicate_response = await GetDuplicateVoucherById(voucher.voucher_id)
            console.log("duplicate_response", duplicate_response)
            if (Array.isArray(duplicate_response?.data?.duplicate_vouchers) && duplicate_response.data.duplicate_vouchers.length > 0) {
                setDuplicate(true);
            } else {
                setDuplicate(false);
            }
        }
        catch (error) {
            console.error("Error fetching voucher details:", error);
        }
 
    };
 
    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedVoucher(null);
    };
 
    const handleVoucherReport = async (
 
    ) => {
        setLoading(true);

        try {
            const response = await GetVoucherReport();
            if (response?.data) {
                setMockVoucherData(response.data);

            }
        }
        catch (error) {
            console.error("Error fetching voucher details:", error);
        }
        finally {
            setLoading(false); // ✅ stop loading
        }
    };

    const handleFilteredVoucherReport = async (filters: FilterCriteria) => {
        setLoading(true);
        // Convert 0 values to ''
        const cleanedFilters = Object.fromEntries(
            Object.entries(filters).map(([key, value]) => [key, value === '0' ? '' : value])
        );
        // Destructure to remove fields
        const {
            department_name,
            employee_name,
            status_label,
            ...filtersToSend
        } = cleanedFilters;

        // Final search payload
        const searchpayload = {
            ...filtersToSend,
            page: null,
            size: null
        };
        try {
            const response = await PostFilteredVoucherReport(searchpayload);
            if (response?.data) {
                setMockVoucherData(response.data.content);
            }
        } catch (error) {
            console.error("Error fetching filtered vouchers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        handleFilteredVoucherReport(filters);
    }, []);

    return (

        <Box sx={{ overflow: 'hidden' }}
        >
            <FilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
                title="Voucher Report Filter"
                onSearch={handleFilteredVoucherReport}
            />

            <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <Box sx={{ p: 1 }}>
                    <VoucherReportHeader onExport={handleExport} />
                    {loading ? ( // ✅ show loader
                        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                            <LoadingBackdrop open={loading} />
                        </Box>
                    ) : (
                        <VoucherTable
                            data={mockVoucherData}
                            onViewVoucher={handleViewVoucher}
                        />
                    )}
                </Box>
            </Paper>

            <CustomDialog
                open={dialogOpen}
                showCloseIcon={true}
                onClose={handleCloseDialog}
                title={t("common.VoucherDetails")}
                content={
                    selectedVoucher ? (
                        <InvoiceDetailCard
                            selectedRow={selectedVoucher}
                            is_report={true}
                            duplicate={duplicate}
                            comparisonResult={comparisonResult}
                            originalData={originalData}
                        />
                    ) : null
                }
                actions={null}
                maxWidth="xl"
                fullWidth
            />
        </Box>
 
    );
} 
 