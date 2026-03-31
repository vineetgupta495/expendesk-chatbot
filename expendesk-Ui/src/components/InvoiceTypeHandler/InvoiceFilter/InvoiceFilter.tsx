import React, { useState, useEffect } from 'react';
import { Paper, Grid, Fade, useTheme } from '@mui/material';
import FilterActionButtons from './FilterActionButton';
import FilterInputFields from './FilterInputFields';
import { InvoiceFIlter } from '../../../intefaces/InvoiceDateCategoryFilterInterface';
import { VoucherExtractedData } from '../../../intefaces/InvoiceTypeInterface';
import { VoucherSaveService } from '../ActionButtons/service/VoucherSaveService';
import { DateRangeConfig } from '../../../intefaces/DateRangeInterface';

interface InvoiceFilterContainerProps {
  isVisible: boolean;
  onClearFilter: () => void;
  onSearch?: (filterCriteria: InvoiceFIlter) => void;
  buttonText?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'text' | 'outlined' | 'contained';
  filterCriteria?: { criteria: InvoiceFIlter };
  currentData: VoucherExtractedData[];
  onAlert: (type: 'success' | 'error', message: string) => void;
  onSearchResponse?: (response: any) => void;
  DateRangeConfig: DateRangeConfig;
}

const InvoiceFilterContainer: React.FC<InvoiceFilterContainerProps> = ({
  isVisible,
  onClearFilter,
  buttonText = 'CLEAR',
  size = 'medium',
  variant = 'outlined',
  filterCriteria,
  currentData,
  onAlert,
  onSearchResponse,
  DateRangeConfig
}) => {
  const theme = useTheme();

  // Local state to track current filter values
  const [currentFilters, setCurrentFilters] = useState<InvoiceFIlter>({
    consolidation_date: '',
    category: '',
    is_liquor: false
  });

  // Initialize local state with props when component mounts or props change
  useEffect(() => {
    if (filterCriteria?.criteria) {
      setCurrentFilters(filterCriteria.criteria);
    }
  }, [filterCriteria]);

  if (!isVisible) return null;

  // Convert Date object to "dd-MM-yyyy" string
  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();
    return `${day}-${month}-${year}`;
  };
  const normalizeDate = (dateStr: string): string => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [yyyy, mm, dd] = dateStr.split('-');
      return `${dd}-${mm}-${yyyy}`;
    }
    return dateStr;
  };

  const deduplicateByVoucherId = (vouchers: any[]) =>
    vouchers.filter(
      (v, i, self) => i === self.findIndex(x => x.voucher_id === v.voucher_id)
    );
  // Handle date change
  const handleDateChange = (date: Date | null) => {
    const formattedDate = formatDate(date);
    setCurrentFilters(prev => ({
      ...prev,
      consolidation_date: formattedDate
    }));
  };

  // Handle category change
  const handleCategoryChange = (event: any) => {
    const value = typeof event === 'string' ? event : event.target.value;
    setCurrentFilters(prev => ({
      ...prev,
      category: value
    }));
  };

  // Handle liquor change
  const handleLiquorChange = (event: any) => {
    const value = typeof event === 'string' ? event : event.target.value;
    const isLiquor = value === 'Yes';
    setCurrentFilters(prev => ({
      ...prev,
      is_liquor: isLiquor
    }));
  };



  // Utility function to convert yyyy-mm-dd → dd-mm-yyyy
  const formatDateToDDMMYYYY = (dateStr: string) => {
    if (!dateStr) return dateStr;

    // Check if it's in yyyy-mm-dd format (basic regex)
    const yyyyMMddRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (yyyyMMddRegex.test(dateStr)) {
      const [yyyy, mm, dd] = dateStr.split("-");
      return `${dd}-${mm}-${yyyy}`;
    }

    // Already in dd-mm-yyyy or some other format → return as is
    return dateStr;
  };


  /* -------------------- Eligibility Processing -------------------- */

  const isOnlyLiquorFilterApplied = () =>
    currentFilters.is_liquor &&
    !currentFilters.consolidation_date &&
    !currentFilters.category;

  const extractVouchers = (eligibilityData: any[]) => {
    const vouchers = currentFilters.is_liquor
      ? eligibilityData.flatMap(i => i.voucher_with_liquor ?? [])
      : eligibilityData.flatMap(i => i.vouchers ?? []);

    return deduplicateByVoucherId(vouchers);
  };

  const handleEligibilityResponse = (response: any) => {
    if (!response?.data) return;

    if (isOnlyLiquorFilterApplied()) {
      const liquorItems = response.data.filter(
        (i: any) => i.voucher_with_liquor?.length > 0
      );

      if (!liquorItems.length) {
        onAlert('error', 'No liquor vouchers found.');
        return;
      }

      onSearchResponse?.(
        liquorItems.flatMap((i:any) => i.voucher_with_liquor)
      );
      onAlert('success', 'Liquor vouchers filtered successfully!');
      return;
    }

    const filtered = response.data.filter((item: any) => {
      const dateMatch =
        !currentFilters.consolidation_date ||
        normalizeDate(item.consolidation_date) ===
          currentFilters.consolidation_date;

      const categoryMatch =
        !currentFilters.category ||
        item.category?.toLowerCase() ===
          currentFilters.category.toLowerCase();

      return dateMatch && categoryMatch;
    });

    if (!filtered.length) {
      onAlert('error', 'No invoice matches the selected criteria.');
      return;
    }

    onSearchResponse?.(extractVouchers(filtered));
    onAlert('success', 'Filter applied successfully!');
  };
 /* -------------------- Search -------------------- */

  const handleSearch = async () => {
    try {
      const unsubmitted = currentData.filter(
        v => v.is_submitted !== 'Y'
      );

      const service = new VoucherSaveService(
        onAlert,
        handleEligibilityResponse
      );

      const draftsSaved =
        await service.saveUnsubmittedDrafts(unsubmitted);

      if (!draftsSaved) return;

      const processedVouchers = unsubmitted.map(v => ({
        ...v,
        is_deleted: 'N',
        liquor_items:
          v.liquor_items?.map(i => ({ ...i, is_deleted: 'N' })) ?? [],
        service_breakage:
          v.service_breakage?.map(s => ({
            ...s,
            is_deleted: s.is_deleted ?? 'N'
          })) ?? []
      }));

      if (!processedVouchers.length) {
        onAlert(
          'success',
          'All vouchers are already submitted, nothing to check.'
        );
        return;
      }

      await service.performEligibilityCheck(processedVouchers, true);
    } catch {
      onAlert('error', 'Error occurred while submitting vouchers');
    }
  };

  // const handleSearch = async () => {
  //   try {
  //     const unsubmittedVouchers = currentData.filter(item => item.is_submitted !== "Y");
  //     const voucherService = new VoucherSaveService(onAlert, (eligibilityResponse) => {
  //       if (!eligibilityResponse?.data) return;

  //       let filteredEligibility: any[] = [];

  //       // Special case: only liquor filter is applied
  //       const isOnlyLiquorFilter =
  //         currentFilters.is_liquor &&
  //         (!currentFilters.consolidation_date || currentFilters.consolidation_date == "") &&
  //         (!currentFilters.category || currentFilters.category == "");

  //       if (isOnlyLiquorFilter) {
  //         filteredEligibility = eligibilityResponse.data.filter((item: any) =>
  //           Array.isArray(item.voucher_with_liquor) && item.voucher_with_liquor.length > 0
  //         );

  //         if (filteredEligibility.length === 0) {
  //           onAlert("error", "No liquor vouchers found.");
  //           return;
  //         }

  //         const allLiquorVouchers = filteredEligibility.flatMap(item => item.voucher_with_liquor);
  //         onSearchResponse?.(allLiquorVouchers);
  //         onAlert('success', 'Liquor vouchers filtered successfully!');
  //         return;
  //       }

  //       filteredEligibility = eligibilityResponse.data.filter((item: any) => {
  //         const formattedConsolidationDate = formatDateToDDMMYYYY(item.consolidation_date);

  //         return (
  //           (!currentFilters.consolidation_date || formattedConsolidationDate === currentFilters.consolidation_date) &&
  //           (!currentFilters.category || item.category.toLowerCase() === currentFilters.category.toLowerCase())
  //         );
  //       });

  //       if (filteredEligibility.length === 0) {
  //         onAlert("error", "No invoice matches the selected criteria.");
  //         return;
  //       }

  //       if (onSearchResponse) {
  //         const allVouchers = currentFilters.is_liquor
  //           ? filteredEligibility.flatMap(item => item.voucher_with_liquor || [])
  //           : filteredEligibility.flatMap(item => item.vouchers || []);

  //         // Deduplicate vouchers by voucher_id
  //         const uniqueVouchers = allVouchers.filter(
  //           (voucher, index, self) =>
  //             index === self.findIndex(v => v.voucher_id === voucher.voucher_id)
  //         );

  //         onSearchResponse(uniqueVouchers);
  //       }


  //       onAlert('success', 'Filter applied successfully!');
  //     });


  //     const draftsSaved = await voucherService.saveUnsubmittedDrafts(unsubmittedVouchers);
  //     if (!draftsSaved) return;

  //     const processedVouchers = unsubmittedVouchers.map(item => {
  //       const processedServiceItems = item.service_breakage?.map(serviceItem => ({
  //         ...serviceItem,
  //         is_deleted: serviceItem.is_deleted == null ? "N" : serviceItem.is_deleted
  //       })) || [];

  //       const processedLiquorItems = item.liquor_items?.map(liquorItem => ({
  //         ...liquorItem,
  //         is_deleted: "N"
  //       })) || [];

  //       return {
  //         ...item,
  //         is_deleted: "N",
  //         liquor_items: processedLiquorItems,
  //         service_breakage: processedServiceItems
  //       };
  //     });

  //     if (processedVouchers.length === 0) {
  //       onAlert('success', 'All vouchers are already submitted, nothing to check.');
  //       return;
  //     }

  //     const result = await voucherService.performEligibilityCheck(processedVouchers, true);

  //   } catch (error) {
  //     onAlert('error', 'Error occurred while submitting vouchers');
  //   }
  // };




  // Handle clear filter
  const handleClearFilter = () => {
    const clearedFilters: InvoiceFIlter = {
      consolidation_date: '',
      category: '',
      is_liquor: false
    };
    setCurrentFilters(clearedFilters);
    onClearFilter();
  };

  return (
    <Fade in={isVisible} timeout={300}>
      <Paper
        elevation={2}
        sx={{
          p: 1,
          mb: 1,
          borderRadius: 2,
          background: `linear-gradient(135deg, ${theme.palette.primary.light} 20%, ${theme.palette.primary.main} 100%)`,
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 20%, ${theme.palette.primary.main} 100%)`,
          }
        }}
      >
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} sm={9} md={9}>
            <FilterInputFields
              filters={currentFilters}
              onDateChange={handleDateChange}
              onCategoryChange={handleCategoryChange}
              onLiquorChange={handleLiquorChange}
              DateRangeConfig={DateRangeConfig}
            />
          </Grid>

          <Grid item xs={12} sm={3} md={3}>
            <FilterActionButtons
              onSearch={handleSearch}
              onClear={handleClearFilter}
              buttonText={buttonText}
              size={size}
              variant={variant}
            />
          </Grid>
        </Grid>

      </Paper>
    </Fade>
  );
};

export default InvoiceFilterContainer;