// utils/exportTripUtils.ts
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateddMMYYYY } from '../../../../components/utis/dateParsingmethod';
import { ro } from 'date-fns/locale';

const today = new Date();
const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;

export const exportTripToExcel = (
  tripData: any[],
  filters: Record<string, string>,
  fileName = 'Category_Datewise_Expense_Report'
) => {
  const worksheet = XLSX.utils.aoa_to_sheet([]);

  // Add FILTERS
  XLSX.utils.sheet_add_aoa(worksheet, [['FILTERS']], { origin: 'A1' });
  const filterEntries = Object.entries(filters).map(([key, value]) => [key, value]);
  XLSX.utils.sheet_add_aoa(worksheet, filterEntries, { origin: 'A2' });

  const dataStartRow = filterEntries.length + 4;

  // VOUCHER SECTION TITLE
  XLSX.utils.sheet_add_aoa(worksheet, [['TRIP DETAILS']], { origin: `A${dataStartRow - 1}` });

  const exportData = tripData.map((item) => {
    const actionDateOnly = item.action_date ? item.action_date.split(' ')[0] : 'N/A';
    return {
      'Employee Name': item.employeeDetails,
      'Department Name': item.department,
      'Trip Name': item.tripName,
      'Date': (item.date),
      'Category': item.category,
      'Total Claimed': item.total,
      'Approved Amount': item.approved,
      'Rejected Amount': item.rejected,
      'Pending Amount': item.pending,
      'Status': item.status,
      'Action Date': actionDateOnly
    };
  });


  XLSX.utils.sheet_add_json(worksheet, exportData, { origin: `A${dataStartRow}`, skipHeader: false });

  const summaryStart = dataStartRow + exportData.length + 3;

  // // SUMMARY SECTION
  let total = 0, rejected = 0, approved = 0, pending = 0;

  tripData.forEach((item) => {
    total += parseFloat(item.total || '0') || 0;
    console.log("item", item);

    approved += parseFloat(item.approved || '0') || 0;
    rejected += parseFloat(item.rejected || '0') || 0;
    pending += parseFloat(item.pending || '0') || 0;

  });

  XLSX.utils.sheet_add_aoa(worksheet, [['SUMMARY']], { origin: `A${summaryStart - 1}` });
  XLSX.utils.sheet_add_aoa(worksheet, [['Total Claimed', total.toFixed(2)]], { origin: `A${summaryStart + 1}` });
  XLSX.utils.sheet_add_aoa(worksheet, [['Total Approved', approved.toFixed(2)]], { origin: `A${summaryStart + 3}` });
  XLSX.utils.sheet_add_aoa(worksheet, [['Total Rejected', rejected.toFixed(2)]], { origin: `A${summaryStart + 4}` });
  XLSX.utils.sheet_add_aoa(worksheet, [['Total Pending', pending.toFixed(2)]], { origin: `A${summaryStart + 5}` });

  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
    { s: { r: dataStartRow - 2, c: 0 }, e: { r: dataStartRow - 2, c: 5 } },
    { s: { r: summaryStart - 1, c: 0 }, e: { r: summaryStart - 1, c: 5 } },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Trip Report');
  XLSX.writeFile(workbook, `${fileName}_${formattedDate}.xlsx`);
};

export const exportTripToPDF = (
  tripData: any[],
  filters: Record<string, string>,
  fileName = 'Category_Datewise_Expense_Report'
) => {
  const doc = new jsPDF('landscape');
  const filterRows = Object.entries(filters).map(([k, v]) => [k, v]);

  let total = 0, rejected = 0, approved = 0, pending = 0;

  const pdfData = tripData.map((item) => {
    const actionDateOnly = item.action_date ? item.action_date.split(' ')[0] : 'N/A';
    const clm = parseFloat(item.total || '0') || 0;
    const app = parseFloat(item.approved || '0') || 0;
    const rej = parseFloat(item.rejected || '0') || 0;
    const pen = parseFloat(item.pending || '0') || 0;

    total += clm;
    approved += app;
    rejected += rej;
    pending += pen;



    return {
      employee: item.employeeDetails,
      department: item.department,
      tripName: item.tripName,
      Date: (item.date),
      category: item.category,
      total: clm.toFixed(2),
      approved: app.toFixed(2),
      rejected: rej.toFixed(2),
      pending: pen.toFixed(2),
      status: item.status,
      action_date: actionDateOnly
    };
  });

  doc.setFontSize(12);
  doc.text('Trip Report', 14, 10);

  autoTable(doc, {
    head: [['Filter', 'Value']],
    body: filterRows,
    startY: 14,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [6, 112, 120], textColor: 255 },
  });

  const tableY = (doc as any).lastAutoTable.finalY + 10;

  autoTable(doc, {
    head: [[
      'Employee',
      'Department',
      'Trip Name',
      'Date',
      'Category',
      'Total Claimed',
      'Approved',
      'Rejected',
      'Pending',
      'Status',
      'Action Date'
    ]],
    body: pdfData.map(row => [
      row.employee,
      row.department,
      row.tripName,
      row.Date,
      row.category,
      row.total,
      row.approved,
      row.rejected,
      row.pending,
      row.status,
      row.action_date
    ]),
    startY: tableY,
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [6, 112, 120], textColor: 255 },
  });

  const finalY = (doc as any).lastAutoTable.finalY || 40;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(33, 37, 41);
  doc.text('Summary', 15, finalY + 10);
  doc.line(15, finalY + 12, 105, finalY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(50);
  doc.text(`Total Claimed        : ${total.toFixed(2)}`, 15, finalY + 20);
  doc.text(`Total Approved   : ${approved.toFixed(2)}`, 15, finalY + 27);
  doc.text(`Total Rejected   : ${rejected.toFixed(2)}`, 15, finalY + 34);
  doc.text(`Total Pending    : ${pending.toFixed(2)}`, 15, finalY + 41);

  doc.save(`${fileName}_${formattedDate}.pdf`);
};
