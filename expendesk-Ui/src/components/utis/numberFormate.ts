export const formatAmount = (value: any) => {
  if (value === -1 || value === "-1" || value == null) return "N/A";
  const num = Number(value);
  return Number.isNaN(num) ? "0.00" : num.toFixed(2);
};
