// exportUtils.ts
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from '../../../components/formatDate';

interface VoucherExportRow {
    employeeDetails: string;
    department: string;
    category: string;
    image: string;
    tripName: string;
    invoiceNo: string;
    invoiceDate: string;
    total: string;
    claimed: string;
    approved: string;
    approvedBy?: string;
    status: string;
}

const getSummary = (data: VoucherExportRow[]) => {
    let totalAmount = 0;
    let claimedAmount = 0;
    let approvedAmount = 0;
    let approvedCount = 0;

    data.forEach(row => {
        totalAmount += Number.parseFloat(row.total || '0');
        claimedAmount += Number.parseFloat(row.claimed || '0');
        if (row.status === 'Approved') {
            approvedAmount += Number.parseFloat(row.approved);
            approvedCount++;
        }
    });

    return { totalAmount, claimedAmount, approvedAmount, approvedCount };
};

const today = new Date();
const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;



export const exportToExcel = (
    data: VoucherExportRow[],
    filterSummary: Record<string, string>,
    fileName = 'Voucher_Report'
) => {


    const exportData = data.map(row => ({
        'Employee Details': row.employeeDetails,
        'Department': row.department,
        'Category': row.category,
        'Image': row.image,
        'Trip Name': row.tripName,
        'Invoice No.': row.invoiceNo,
        'Invoice Date': row.invoiceDate,
        'Total': row.total,
        'Claimed': row.claimed,
        'Approved': row.approved,
        'Approved By': row.approvedBy,
        'Status': row.status,
    }));

    const worksheet = XLSX.utils.aoa_to_sheet([]);

    // FILTER SECTION
    XLSX.utils.sheet_add_aoa(worksheet, [['FILTERS']], { origin: 'A1' });
    const filterEntries = Object.entries(filterSummary).map(([key, value]) => [key, value]);
    XLSX.utils.sheet_add_aoa(worksheet, filterEntries, { origin: 'A2' });

    const dataStartRow = filterEntries.length + 4;

    // VOUCHER DETAILS SECTION
    XLSX.utils.sheet_add_aoa(worksheet, [['VOUCHER DETAILS']], { origin: `A${dataStartRow - 1}` });
    XLSX.utils.sheet_add_json(worksheet, exportData, { origin: `A${dataStartRow}`, skipHeader: false });

    // SUMMARY SECTION
    const summary = getSummary(data);
    const summaryStartRow = dataStartRow + exportData.length + 3;

    console.log("summary", summary.totalAmount)

    // 1. Add SUMMARY title
    XLSX.utils.sheet_add_aoa(worksheet, [['SUMMARY']], { origin: `A${summaryStartRow - 1}` });


    // 2. Add individual summary lines (separated to avoid merging problems)
    // const totalAmount = typeof summary.totalAmount === 'number' ? summary.totalAmount : parseFloat(summary.totalAmount || '0');

    XLSX.utils.sheet_add_aoa(worksheet, [['Total Amount', summary.totalAmount ?? '']], { origin: `A${summaryStartRow + 1}` });

    XLSX.utils.sheet_add_aoa(worksheet, [['Claimed Amount', summary.claimedAmount ?? '']], { origin: `A${summaryStartRow + 2}` });
    XLSX.utils.sheet_add_aoa(worksheet, [['Approved Amount', summary.approvedAmount ?? '']], { origin: `A${summaryStartRow + 3}` });
    XLSX.utils.sheet_add_aoa(worksheet, [['Total Approved Vouchers', summary.approvedCount ?? '']], { origin: `A${summaryStartRow + 4}` });

    worksheet['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }, // FILTERS
        { s: { r: dataStartRow - 2, c: 0 }, e: { r: dataStartRow - 2, c: 5 } }, // VOUCHER DETAILS
        { s: { r: summaryStartRow - 1, c: 0 }, e: { r: summaryStartRow - 1, c: 5 } }, // SUMMARY (moved up)
    ];


    // Column widths for readability

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Vouchers');
    XLSX.writeFile(workbook, `${fileName}_${formattedDate}.xlsx`);
};
export const exportToExcelAccounts = (
    data: any[],
    fileName = 'Voucher_Report_Accounts'
) => {
    const exportData = data.map(row => ({
        'Employee Code': row.employee_code,
        'Grade': row.grade,
        'Department Code': row.department_code,
        'Designation': row.designation,
        'Trip Details': row.trip_name,
        'Visited City': row.trip_city,       // ✅ NEW
        'Invoice No.': row.invoice_no,
        'Invoice Date': row.invoice_date ? formatDate(row.invoice_date) : '',
        'Approved Amount': row.approved_amount ?? '',
    }));

    const worksheet = XLSX.utils.aoa_to_sheet([]);

    XLSX.utils.sheet_add_json(worksheet, exportData, { origin: 'A1', skipHeader: false });

    worksheet['!cols'] = [
        { wch: 15 }, // Date
        { wch: 15 }, // Employee Code
        { wch: 10 }, // Grade
        { wch: 18 }, // Department Code
        { wch: 20 }, // Designation
        { wch: 20 }, // Trip Details
        { wch: 25 }, // Visited City   ✅ NEW
        { wch: 25 }, // Invoice No.
        { wch: 18 }, // Approved Amount
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Vouchers');
    XLSX.writeFile(workbook, `${fileName}_${formattedDate}.xlsx`);
};
export const exportToPDF = (
    data: VoucherExportRow[],
    filterSummary: Record<string, string>,
    fileName = 'Voucher_Report'
) => {
    const doc = new jsPDF('landscape');
    const summary = getSummary(data);

    const columns = [
        { header: 'Emp. Details', dataKey: 'employeeDetails' },
        { header: 'Dept.', dataKey: 'department' },
        { header: 'Category', dataKey: 'category' },
        { header: 'Image', dataKey: 'image' },
        { header: 'Trip Name', dataKey: 'tripName' },
        { header: 'Invoice No.', dataKey: 'invoiceNo' },
        { header: 'Invoice Date', dataKey: 'invoiceDate' },
        { header: 'Total', dataKey: 'total' },
        { header: 'Claimed', dataKey: 'claimed' },
        { header: 'Approved', dataKey: 'approved' },
        { header: 'Approved By', dataKey: 'approvedBy' },
        { header: 'Status', dataKey: 'status' },
    ];

    const filterSummaryRows = Object.entries(filterSummary).map(([k, v]) => [k, v]);

    doc.setFontSize(12);
    doc.text('Voucher Details Report', 14, 10);

    autoTable(doc, {
        head: [['Filter', 'Value']],
        body: filterSummaryRows,
        startY: 14,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [6, 112, 120], textColor: 255 },
    });

    const tableStartY = (doc as any).lastAutoTable.finalY + 10;

    autoTable(doc, {
        columns,
        body: data as any[],
        startY: tableStartY,
        margin: { left: 10, right: 10 },
        headStyles: { fillColor: [6, 112, 120], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 2 },
        theme: 'striped',
    });

    let finalY = (doc as any).lastAutoTable.finalY || 40;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(33, 37, 41);
    doc.text('Summary', 15, finalY + 10);

    doc.setDrawColor(180);
    doc.line(15, finalY + 12, 105, finalY + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(50);
    doc.text(`Total Amount        : ${summary.totalAmount.toFixed(2)}`, 15, finalY + 20);
    doc.text(`Claimed Amount   : ${summary.claimedAmount.toFixed(2)}`, 15, finalY + 27);
    doc.text(`Approved Amount : ${summary.approvedAmount.toFixed(2)}`, 15, finalY + 34);
    doc.text(`Approved Vouchers: ${summary.approvedCount}`, 15, finalY + 41);

    doc.save(`${fileName}_${formattedDate}.pdf`);
};
