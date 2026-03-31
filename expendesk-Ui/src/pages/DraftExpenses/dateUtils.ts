export const isFutureTrip = (
  fromDate?: string,
  toDate?: string
): boolean => {
  if (!fromDate || !toDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const from = new Date(fromDate);
  const to = new Date(toDate);

  return from > today && to > today;
};
