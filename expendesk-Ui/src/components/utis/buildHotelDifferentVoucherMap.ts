export const buildHotelDifferentVoucherMap = (hotelData: any): Record<string, boolean> => {
  const result: Record<string, boolean> = {};
  // Ensure hotelData is always an array
  const dataArray = Array.isArray(hotelData)
    ? hotelData
    : hotelData
    ? [hotelData]
    : [];

  if (dataArray.length === 0) return result;

  dataArray.forEach((hotelGroup) => {
    // Generate a unique key (hotel_id or voucher_ids fallback)
    const key =
      hotelGroup?.hotel_id ||
      (Array.isArray(hotelGroup?.voucher_ids)
        ? hotelGroup.voucher_ids.join("_")
        : null);

    if (!key) return;

    let hasDifferent = false;

    // -------------------------------------------------------
    // 1️⃣ DIRECT VOUCHER LIST (Highest Priority)
    // -------------------------------------------------------
    if (Array.isArray(hotelGroup?.voucher_list)) {
      hasDifferent = hotelGroup.voucher_list.some((v : any) => v?.different === true);
    }

    // -------------------------------------------------------
    // 2️⃣ CONSOLIDATION LIST → VOUCHER LIST (Fallback)
    // -------------------------------------------------------
    else if (Array.isArray(hotelGroup?.consolidation_list)) {
      for (const cons of hotelGroup.consolidation_list) {
        if (Array.isArray(cons?.voucher_list)) {
          if (cons.voucher_list.some((v : any) => v?.different === true)) {
            hasDifferent = true;
            break;
          }
        }
      }
    }

    result[key] = hasDifferent;
  });

  return result;
};
