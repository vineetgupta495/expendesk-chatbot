import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  CheckCircleOutline as CheckCircle,
  ErrorOutline as AlertCircle,
  Edit as EditDocumentIcon,
  LocalBar as LocalBarIcon,
} from '@mui/icons-material';
import NewReleasesSharpIcon from '@mui/icons-material/NewReleasesSharp';
import NewReleasesOutlinedIcon from '@mui/icons-material/NewReleasesOutlined';
import { EligibilityItem } from '../../../../intefaces/EligibilityItem';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { InvoiceFIlter } from '../../../../intefaces/InvoiceDateCategoryFilterInterface';
import RemarksModal from '../../../Dialog/RemarksModal';
import { formatDateddMMYYYY } from '../../../utis/dateParsingmethod';
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CustomDialog from '../../../Dialog/CustomDialog';
import { EditVoucher } from '../../EditVoucher/EditVoucher';
import { useTranslation } from 'react-i18next';

type ExpenseTableProps = {
  data: EligibilityItem[];
  onVoucherClick: (vouchers: VoucherExtractedData[]) => void;
  onLiquorVoucherClick: (vouchers: VoucherExtractedData[]) => void;
  onDuplicateVoucherClick: (vouchers: VoucherExtractedData[]) => void;
  onFilterCriteriaChange: (criteria: InvoiceFIlter) => void;
  onDataUpdate?: (updatedData: EligibilityItem[]) => void;
  source: 'submit' | 'self' | null;
  onEligibilityCheckResponse: (response: any, source: 'submit' | 'self') => void;
  onDraftSaved: (responses: { index: number; data: Partial<VoucherExtractedData> }[]) => void;

};



const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'travel':
      return '🧳';
    case 'food':
      return '🍽️';
    case 'accommodation':
      return '🏨';
    default:
      return '📁';
  }
};



const ExpenseTable: React.FC<ExpenseTableProps> = ({
  data,
  source,
  onVoucherClick,
  onLiquorVoucherClick,
  onDuplicateVoucherClick,
  onFilterCriteriaChange,
  onEligibilityCheckResponse,
  onDraftSaved,
  onDataUpdate = () => { },
}) => {
  const { t } = useTranslation();
  const [tableData, setTableData] = useState(data);
  const [remarksModalOpen, setRemarksModalOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedRemarks, setSelectedRemarks] = useState('');
  const [submittedRows, setSubmittedRows] = useState<number[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<VoucherExtractedData[] | null>(null);
  const [expense, setExpense] = useState<EligibilityItem | null>(null);

  useEffect(() => {
    setTableData(data);
    onDataUpdate(data);
  }, [data]);

  // const handleVoucherClick = (expense: EligibilityItem) => {
  //   onVoucherClick(expense.vouchers ?? []);
  //   onFilterCriteriaChange({
  //     consolidation_date: formatDateddMMYYYY(expense.consolidation_date),
  //     category: expense.category,
  //     is_liquor: false,
  //   });
  // };


const handleVoucherClick = (expense: EligibilityItem) => {
  setSelectedVoucher(expense.vouchers ?? []);
  setExpense(expense);        // ✅ set the expense too
  setOpenDialog(true);        // ✅ this actually opens the dialog
};
  const handleLiquorVoucherClick = (expense: EligibilityItem) => {
    onLiquorVoucherClick(expense.voucher_with_liquor ?? []);
    onFilterCriteriaChange({
      consolidation_date: formatDateddMMYYYY(expense.consolidation_date),
      category: expense.category,
      is_liquor: true,
    });
  };


  const handleDuplicateVoucherClick = (expense: EligibilityItem) => {
    onDuplicateVoucherClick(expense.vouchers ?? []);
    onFilterCriteriaChange({
      consolidation_date: formatDateddMMYYYY(expense.consolidation_date),
      category: expense.category,
      is_liquor: Array.isArray(expense.voucher_with_liquor) && expense.voucher_with_liquor.length > 0,
    });
  };

  const handleRemarkChange = (index: number, value: string) => {
    const updatedData = [...tableData];
    updatedData[index].remarks = value;
    setTableData(updatedData);
    onDataUpdate(updatedData);
  };

  const openRemarksModal = (index: number, initialRemarks: string) => {
    setSelectedIndex(index);
    setSelectedRemarks(initialRemarks);
    setRemarksModalOpen(true);
  };

  const handleRemarksSave = (newRemark: string) => {
    if (selectedIndex !== null) {
      handleRemarkChange(selectedIndex, newRemark);
      setSubmittedRows(prev => [...new Set([...prev, selectedIndex])]);
    }
    setRemarksModalOpen(false);
  };

  const isSubmitted = (idx: number) => submittedRows.includes(idx);

 const formatCurrencyOrNA = (value: number | string) => {
  if (value === -1 || value === "-1") return "N/A";
  return Number(value).toFixed(2);
};

  const hasCategory = tableData.some(expense => expense.category);

const hasBothDates = (expense: EligibilityItem) =>
  Boolean(expense.consolidation_date && expense.to_date);

const getRowBackground = (expense: EligibilityItem) =>
  !expense.eligible || expense.voucher_with_liquor?.length
    ? '#ffe5e5'
    : '#fff';

  return (
    <Paper>
      <Box sx={{ px: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6">{t("selfValidation.table.ExpenseDetails")}</Typography>
      </Box>
      <TableContainer sx={{ overflowX: { xs: 'auto', md: 'auto', lg: 'auto', xl: 'auto' } }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f3f4f6' }}>
            <TableRow>
              {tableData.some(e => e.consolidation_date && e.to_date) ? (
                <>
                  <TableCell>{t("selfValidation.table.FromDate")}</TableCell>
                  <TableCell>To Date</TableCell>
                </>
              ) : (
                <TableCell>{t("selfValidation.table.Date")}</TableCell>
              )}
              {hasCategory && <TableCell>{t("selfValidation.table.Category")}</TableCell>}
              <TableCell>{t("selfValidation.table.Current")}</TableCell>
              <TableCell>{t("selfValidation.table.Submitted")}</TableCell>
              <TableCell>{t("selfValidation.table.Approved")}</TableCell>
              <TableCell>{t("selfValidation.table.Eligiblity")}</TableCell>
              <TableCell>{t("selfValidation.table.Remaining")}</TableCell>
              <TableCell>{t("selfValidation.table.Status")}</TableCell>
              <TableCell>{t("selfValidation.table.EditVouchers")}</TableCell>
              <TableCell>{t("selfValidation.table.LiquorFound")}</TableCell>
              <TableCell>{t("selfValidation.table.DuplicateFound")}</TableCell>
              {source === 'submit' && <TableCell>{t("selfValidation.table.Explanation")}</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {tableData.map((expense, idx) => {
              const submitted = isSubmitted(idx);
              const eligibleWithoutLiquor =
              expense.eligible && (expense.voucher_with_liquor?.length ?? 0) === 0;
              let IconComponent = NewReleasesSharpIcon;
let iconColor: "success.main" | "warning.main" = "warning.main";

if (submitted) {
  IconComponent = NewReleasesOutlinedIcon;
  iconColor = eligibleWithoutLiquor ? "success.main" : "warning.main";
} else {
  IconComponent = NewReleasesSharpIcon;
  iconColor = eligibleWithoutLiquor ? "success.main" : "warning.main";
}
             // const hasBothDates = expense.consolidation_date && expense.to_date;
             const showDateRange = hasBothDates(expense);
              return (
                <TableRow
                  key={`${expense.consolidation_date}-${expense.category}`}
                  // key={idx}
                  sx={{ backgroundColor: getRowBackground(expense) }}
                  // sx={{
                  //   backgroundColor:
                  //     !expense.eligible || (expense.voucher_with_liquor?.length !== 0)
                  //       ? '#ffe5e5'
                  //       : '#fff',
                  // }}
                >
                  {showDateRange ? (
                    <>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2">
                            {formatDateddMMYYYY(expense.consolidation_date)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2">
                            {formatDateddMMYYYY(expense.to_date)}
                          </Typography>
                        </Box>
                      </TableCell>
                    </>
                  ) : (
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'gray' }} />
                        <Typography variant="body2">
                          {formatDateddMMYYYY(expense.consolidation_date)}
                        </Typography>
                      </Box>
                    </TableCell>
                  )}
                  {expense.category && (
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <span style={{ marginRight: 8 }}>{getCategoryIcon(expense.category)}</span>
                        <Typography variant="body2">{expense.category}</Typography>
                      </Box>
                    </TableCell>
                  )}
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      color={
                        expense.current_amount > expense.remaining_amount ? 'error' : 'textPrimary'
                      }
                    >
                     {expense.current_amount.toFixed(2)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{(expense.submitted_amount.toFixed(2))}</TableCell>
                  <TableCell align="right">{(expense.approved_amount.toFixed(2))}</TableCell>
                  <TableCell align="right">{formatCurrencyOrNA(expense.eligible_amount)}</TableCell>
                  <TableCell align="right">{formatCurrencyOrNA(expense.remaining_amount)}</TableCell>
                  <TableCell>
                    {expense.eligible ? (
                      <Chip
                        icon={<CheckCircle sx={{ fontSize: 16 }} />}
                        label={t("selfValidation.table.WithinLimit")}
                        size="small"
                        color="success"
                      />
                    ) : (
                      <Chip
                        icon={<AlertCircle sx={{ fontSize: 16 }} />}
                        label={t("selfValidation.table.OverLimit")}
                        size="small"
                        color="error"
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => handleVoucherClick(expense)}
                      size="small"
                      sx={{
                        color: 'primary.main',
                        '&:hover': { backgroundColor: 'primary.light', color: 'primary.dark' },
                      }}
                    >
                      <EditDocumentIcon fontSize="medium" />
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    {expense.voucher_with_liquor?.length !== 0 && (
                      <IconButton
                        onClick={() => handleLiquorVoucherClick(expense)}
                        size="small"
                        sx={{ color: 'error.main' }}
                      >
                        <LocalBarIcon fontSize="medium" />
                      </IconButton>
                    )}
                  </TableCell>
                  <TableCell>
                    {expense.vouchers && expense.vouchers.length > 0 && expense.vouchers[0].duplicate_group_draft_vouchers?.length !== 0 && (
                      <IconButton
                        onClick={() => handleDuplicateVoucherClick(expense)}
                        size="small"
                        sx={{ color: 'error.main' }}
                      >
                        <ContentCopyIcon fontSize="medium" />
                      </IconButton>
                    )}
                  </TableCell>
                  
                  {source === 'submit' && (
                    <TableCell>
                      <Tooltip
                        title={
                          isSubmitted(idx)
                            ? 'Explanation Added'
                            : (expense.eligible && (expense.voucher_with_liquor?.length === 0))
                              ? "Adding explanation is not mandatory"
                              : expense.remarks
                                ? 'Edit Explanation'
                                : t('selfValidation.AddExplanation')
                        }
                      >
                        {/* <IconButton onClick={() => openRemarksModal(idx, expense.remarks || '')}>
                          {isSubmitted(idx) && (expense.eligible && (expense.voucher_with_liquor?.length === 0)) ? (
                            <NewReleasesOutlinedIcon sx={{ color: 'success.main' }} />
                          ) : isSubmitted(idx) ? (
                            <NewReleasesOutlinedIcon sx={{ color: 'warning.main' }} />
                          ) : (expense.eligible && (expense.voucher_with_liquor?.length === 0)) ? (
                            <NewReleasesSharpIcon sx={{ color: 'success.main' }} />
                          ) : (
                            <NewReleasesSharpIcon sx={{ color: 'warning.main' }} />
                          )}
                        </IconButton> */}
                        <IconButton onClick={() => openRemarksModal(idx, expense.remarks || '')}>
                          <IconComponent sx={{ color: iconColor }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  )}


                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <CustomDialog
        fullWidth
        open={openDialog}
        maxWidth="md"
        onClose={() => setOpenDialog(false)}
        title={t("selfValidation.EditVouchersDialog.EditVouchers")}
        content={
          selectedVoucher ? (
            <EditVoucher
              voucher={selectedVoucher}
              expense={expense}
              onClose={() => setOpenDialog(false)}
              onEligibilityCheckResponse={onEligibilityCheckResponse}
              onDraftSaved={onDraftSaved}
              tableData={tableData}
              source={source}
            />
          ) : null
        }
      />

      <RemarksModal
        open={remarksModalOpen}
        onClose={() => setRemarksModalOpen(false)}
        onSave={handleRemarksSave}
        initialRemarks={selectedRemarks}
      />
    </Paper>
  );
};

export default ExpenseTable;
