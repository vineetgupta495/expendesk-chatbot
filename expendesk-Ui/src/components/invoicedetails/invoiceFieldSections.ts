import { formatDate } from "../formatDate"; // adjust path

interface SectionField {
  title: string;
  fields: [string, string | number | null][];
}

export const getInvoiceInfoData = (selectedRow: any) => {
  const infoSummary: [string, string | number | null][] = [
    ["invoiceField.category", selectedRow.invoice_type ?? ""],
    ["invoiceField.amount", `${selectedRow.total_amount ?? 0}`],
    ["invoiceField.invoiceDate", formatDate(selectedRow.invoice_date) ?? ""],
    ["invoiceField.amountClaimed", `${selectedRow.claimed_amount ?? 0}`],
    ["invoiceField.sgstAmount", selectedRow.sgst_amount ?? ""],
    ["invoiceField.cgstAmount", selectedRow.cgst_amount ?? ""],
    ["invoiceField.currency", selectedRow.currency ?? ""],
    ["invoiceField.spentAt", selectedRow.merchant_name ?? ""],
    ["invoiceField.cityName", selectedRow.city ?? ""],
  ];

  const groupedSections: SectionField[] = [
    {
      title: "invoiceField.guestDetails",
      fields: [
        ["invoiceField.guest", selectedRow.guest_name ?? ""],
        ["invoiceField.checkIn", selectedRow.check_in_date ? formatDate(selectedRow.check_in_date) : ""],
        ["invoiceField.checkOut", selectedRow.check_out_date ? formatDate(selectedRow.check_out_date) : ""],
        ["invoiceField.arrival", selectedRow.arrival_date ? formatDate(selectedRow.arrival_date) : ""],
        ["invoiceField.departure", selectedRow.departure_date ? formatDate(selectedRow.departure_date) : ""],
        ["invoiceField.city", selectedRow.city ?? ""],
        ["invoiceField.state", selectedRow.state ?? ""],
      ],
    },
    {
      title: "invoiceField.merchantDetails",
      fields: [
        ["invoiceField.merchant", selectedRow.merchant_name ?? ""],
        ["invoiceField.company", selectedRow.guest_company_name ?? ""],
        ["invoiceField.invoiceNo", selectedRow.invoice_no ?? ""],
        ["invoiceField.invoiceDate", formatDate(selectedRow.invoice_date) ?? ""],
        ["invoiceField.paymentMode", selectedRow.payment_mode ?? ""],
      ],
    },
  ];

  return { infoSummary, groupedSections };
};

