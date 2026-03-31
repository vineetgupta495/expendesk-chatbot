

export const prepareVoucherForWorkflow = (
  voucher: any,
  action: 'A' | 'R' | 'Q' = 'A',
  comments: string = ''
) => {
  let voucherItem: any;


  if (voucher.voucher && typeof voucher.voucher === 'object') {
    voucherItem = { ...voucher.voucher };
  } else {
    voucherItem = { ...voucher };
  }

  voucherItem.workflow_action = voucherItem.workflow_action || action;
  voucherItem.workflow_comments = voucherItem.workflow_comments || comments;


  if (!voucherItem.hasOwnProperty('approved_amount') || voucherItem.approved_amount == null || (voucherItem.workflow_action === "A" && voucherItem.approved_amount === 0)) {
    voucherItem.approved_amount = Number(
      voucher.claimed_amount 
    );
  }
  else {
    voucherItem.approved_amount = Number(voucherItem.approved_amount);
  }
  return voucherItem;
};


export const prepareConsolidationForWorkflow = (consolidation: any) => {
  if (consolidation.expenses && Array.isArray(consolidation.expenses)) {
    return {
      consolidation_id: consolidation.consolidation_id,
      trip_id: consolidation.trip_id,
      claimed_amount: consolidation.claimed_amount,
      eligibility_amount: consolidation.eligibility_amount,
      expense_type: consolidation.type,
      has_liquor: consolidation.has_liquor,
      remarks: consolidation.reason,
      consolidation_date: consolidation.date,
      approved_amount:" ",
      voucher_ids: consolidation.expenses.map((expense: any) => expense.id),
    };
  } else {
    return consolidation;
  }
};
