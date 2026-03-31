export function buildDifferentVoucherMap(
  data: any[],
  isHotel: boolean = false
): Record<number, number[]> {
  const map: Record<number, number[]> = {};

  if (!Array.isArray(data)) return map;

  data.forEach((item: any) => {
    if (isHotel && Array.isArray(item.consolidation_list)) {
      item.consolidation_list.forEach((consolidation: any) => {
        const diffVouchers =
          consolidation.voucher_list
            ?.filter((v: any) => v.different)
            ?.map((v: any) => v.voucher_id) || [];
        if (diffVouchers.length > 0) {
          map[consolidation.consolidation_id] = diffVouchers;
        }
      });
    }

    // 🔹 For non-hotel: data → [{ voucher_list: [...] }]
    else if (!isHotel && Array.isArray(item.voucher_list)) {
      const diffVouchers =
        item.voucher_list
          ?.filter((v: any) => v.different)
          ?.map((v: any) => v.voucher_id) || [];
      if (diffVouchers.length > 0) {
        map[item.consolidation_id] = diffVouchers;
      }
    }
  });

  return map;
}
