import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const today = new Date();
const formattedDate = `${String(today.getDate()).padStart(2, "0")}-${String(
  today.getMonth() + 1
).padStart(2, "0")}-${today.getFullYear()}`;

// HH:mm:ss → seconds
const durationToSeconds = (duration: string) => {
  if (!duration) return 0;

  const [h = 0, m = 0, s = 0] = duration.split(":").map(Number);
  return h * 3600 + m * 60 + s;
};

// seconds → HH:mm:ss
const secondsToDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    s
  ).padStart(2, "0")}`;
};

const groupByTenant = (data: any[]) => {
  const grouped: Record<string, any[]> = {};

  data.forEach((row) => {
    if (!grouped[row.tenantCode]) grouped[row.tenantCode] = [];
    grouped[row.tenantCode].push(row);
  });

  return grouped;
};

export const exportLoginDurationToExcel = (
  data: any[],
  filters: Record<string, string>,
  fileName = "Tenant_Login_Duration_Report"
) => {
  const worksheet = XLSX.utils.aoa_to_sheet([]);

  XLSX.utils.sheet_add_aoa(worksheet, [["FILTERS"]], { origin: "A1" });

  const filterEntries = Object.entries(filters).map(([k, v]) => [k, v]);

  XLSX.utils.sheet_add_aoa(worksheet, filterEntries, { origin: "A2" });

  let rowIndex = filterEntries.length + 4;

  const grouped = groupByTenant(data);

  Object.keys(grouped).forEach((tenant) => {
    const rows = grouped[tenant];

    XLSX.utils.sheet_add_aoa(
      worksheet,
      [[`Tenant: ${tenant}`]],
      { origin: `A${rowIndex}` }
    );

    rowIndex++;

    XLSX.utils.sheet_add_aoa(
      worksheet,
      [["User Name", "Email", "Login Time", "Logout Time", "Duration"]],
      { origin: `A${rowIndex}` }
    );

    rowIndex++;

    let totalSeconds = 0;

    rows.forEach((item) => {
      const sec = durationToSeconds(item.duration);
      totalSeconds += sec;

      XLSX.utils.sheet_add_aoa(
        worksheet,
        [[
          item.userName,
          item.email,
          item.loginTime,
          item.logoutTime || "N/A",
          item.duration,
        ]],
        { origin: `A${rowIndex}` }
      );

      rowIndex++;
    });

    XLSX.utils.sheet_add_aoa(
      worksheet,
      [["TOTAL TIME", "", "", "", secondsToDuration(totalSeconds)]],
      { origin: `A${rowIndex}` }
    );

    rowIndex += 3;
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Login Duration Report");

  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportLoginDurationToPDF = (
  data: any[],
  filters: Record<string, string>,
  fileName = "Tenant_Login_Duration_Report"
) => {
  const doc = new jsPDF("landscape");

  const filterRows = Object.entries(filters).map(([k, v]) => [k, v]);

  doc.setFontSize(12);
  doc.text("Tenant Login Duration Report", 14, 10);

  autoTable(doc, {
    head: [["Filter", "Value"]],
    body: filterRows,
    startY: 14,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [6, 112, 120], textColor: 255 },
  });

  let startY = (doc as any).lastAutoTable.finalY + 10;

  const grouped = groupByTenant(data);

  Object.keys(grouped).forEach((tenant) => {
    const rows = grouped[tenant];

    doc.setFont("helvetica", "bold");
    doc.text(`Tenant: ${tenant}`, 14, startY);

    startY += 4;

    let totalSeconds = 0;

    const body = rows.map((item) => {
      const sec = durationToSeconds(item.duration);
      totalSeconds += sec;

      return [
        item.userName,
        item.email || "N/A",
        item.loginTime,
        item.logoutTime || "N/A",
        item.duration,
      ];
    });

    autoTable(doc, {
      head: [["User Name", "Email", "Login Time", "Logout Time", "Duration"]],
      body,
      startY,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [6, 112, 120], textColor: 255 },
    });

    startY = (doc as any).lastAutoTable.finalY + 5;

    doc.setFont("helvetica", "bold");
    doc.text(
      `TOTAL TIME: ${secondsToDuration(totalSeconds)}`,
      14,
      startY
    );

    startY += 10;
  });

  doc.save(`${fileName}.pdf`);
};