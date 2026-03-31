import { parse } from "date-fns";

export const parseInitialDate = (dateStr: string) => {
  try {
    return parse(dateStr, 'yyyy-MM-dd', new Date());
  } catch (error) {
    return new Date();
  }
};


export const formatDateddMMYYYY = (dateString: string) => {
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
};

export const formatDatefromddMMYYYYToyyyyMMdd = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = (`0${date.getMonth() + 1}`).slice(-2); // Months are 0-based
  const day = (`0${date.getDate()}`).slice(-2);
  return `${year}-${month}-${day}`;
};

// helper to convert dd-mm-yyyy → yyyy-mm-dd
export const formatDate = (dateStr: string | null | undefined): string | null => {
  if (!dateStr) return null;
  const [dd, mm, yyyy] = dateStr.split("-");
  return `${yyyy}-${mm}-${dd}`;
};


export const sortByInvoiceDateDesc = (data: any[]) => {
  return [...data].sort((a, b) => {
    const parseDate = (dateStr: string | null) => {
      if (!dateStr) return null;

      // yyyy-mm-dd
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return new Date(dateStr);
      }

      // dd-mm-yyyy
      if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) {
        const [day, month, year] = dateStr.split("-");
        return new Date(`${year}-${month}-${day}`);
      }

      return new Date(dateStr); // fallback
    };

    const dateA = parseDate(a.invoice_date);
    const dateB = parseDate(b.invoice_date);

    // Push null/invalid dates to bottom
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;

    return dateB.getTime() - dateA.getTime(); // descending
  });
};


export const formatDatetoddMMYYYY = (dateStr?: string | Date | null): string => {
  if (!dateStr) return "-";

  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-"; // handle invalid dates

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
};

