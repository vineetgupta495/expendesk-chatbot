

/**
 * Converts an ISO date string to 'dd-mm-yyyy' format.
 * @param dateString ISO date string
 * @returns formatted date as 'dd-mm-yyyy'
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); 
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};


export const parseDDMMYYYY = (str: string): Date => {
  const [day, month, year] = str.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const formatToDD_MM_YYYY = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};


export const formatDateddMMYYYY = (timestamp: number | string | Date | null | undefined): string => {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'N/A'; 

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); 
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};