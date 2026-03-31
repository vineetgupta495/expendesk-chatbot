export const buildConsolidationList = (selectedRow: any, consolidatedList: any[]) => {
  if (!selectedRow || !Array.isArray(consolidatedList)) {
    return [];
  }

  const selectedVoucherIds = [selectedRow.voucher_id];

  return consolidatedList
    .map((consolidation) => {
      const voucherList = consolidation.voucher_list || [];
      const matchedVoucherIds = voucherList
        .filter((voucher: any) => selectedVoucherIds.includes(voucher.voucher_id))
        .map((voucher: any) => voucher.voucher_id);

      if (matchedVoucherIds.length > 0) {
        const {
          delegation_from_date,
          delegation_on,
          delegation_to_date,
          step_sequence_id,
          voucher_list: _voucherList,
          matched_vouchers_count,
          ...rest
        } = consolidation;

        return { ...rest, approved_amount: null };
      }

      return null;
    })
    .filter(Boolean);
};

export const prepareSelectedData = (
  from_consolidation: boolean,
  consolidatedList: any[],
  selecedData: any
) => {
  if (!from_consolidation) return selecedData;

  const matchedVouchers: any[] = [];

  consolidatedList.forEach((consolidation: any) => {
    const vouchers = consolidation.voucher_list || [];
    vouchers.forEach((voucher: any) => {
      if (
        selecedData &&
        !Array.isArray(selecedData) &&
        typeof selecedData === "object" &&
        "voucher_id" in selecedData &&
        voucher.voucher_id === selecedData.voucher_id
      ) {
        matchedVouchers.push(voucher);
      }
    });
  });

  return matchedVouchers;
};