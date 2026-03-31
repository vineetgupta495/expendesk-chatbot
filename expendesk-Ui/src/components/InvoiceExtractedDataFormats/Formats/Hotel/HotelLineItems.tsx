import React, { useEffect, useState, useRef, useCallback, memo } from 'react';
import { Box, Typography, Paper, IconButton, Stack, Button } from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { HotelLineItems, VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import HotelLineItemFormat from './HotelLineItemFormat';
import CustomDialog from '../../../Dialog/CustomDialog';
import { DateRangeConfig } from '../../../../intefaces/DateRangeInterface';
import { useTranslation } from 'react-i18next';

export interface HotelLineItemsListProps {
  data: HotelLineItems[];
  onChange?: (updatedData: HotelLineItems[]) => void;
  DateRangeConfig: DateRangeConfig;
  is_submitted?: string;
  from?: 'ApprovervoucherView' | 'other';
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean;
  data1: VoucherExtractedData;
  currentComparisonResult: any;
}

const MemoizedHotelLineItem = memo<{
  item: HotelLineItems;
  actualIndex: number;
  visibleIndex: number;
  onFieldChange: (index: number, field: keyof HotelLineItems, value: any) => void;
  onBillTypeChange: (index: number, newBillType: string, oldItem: HotelLineItems) => void;
  onDelete: (index: number) => void;
  DateRangeConfig: DateRangeConfig;
  is_submitted?: string;
  from?: 'ApprovervoucherView' | 'other';
  fromSentBack?: boolean;
  fromApproverSentBack?: boolean;
  t: any;
  data1: VoucherExtractedData;
  currentComparisonResult: any;
}>(({
  item,
  actualIndex,
  visibleIndex,
  onFieldChange,
  onBillTypeChange,
  onDelete,
  DateRangeConfig,
  is_submitted,
  from,
  fromSentBack,
  fromApproverSentBack,
  t,
  data1,
  currentComparisonResult
}) => {
  return (
    <Paper
      key={item.id || `item-${actualIndex}`}
      elevation={1}
      sx={{ mb: 3, p: 2, position: 'relative' }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="subtitle1">
          {t("hotelLineItem.VoucherItems")} #{visibleIndex + 1}
        </Typography>
        <IconButton
          color="error"
          onClick={() => onDelete(actualIndex)}
          aria-label="delete item"
          disabled={fromSentBack || fromApproverSentBack}
        >
          <DeleteForeverIcon />
        </IconButton>
      </Stack>
      <HotelLineItemFormat
        data={item}
        onFieldChange={(field, value) => onFieldChange(actualIndex, field, value)}
        onBillTypeChange={(newBillType, oldItem) => onBillTypeChange(actualIndex, newBillType, oldItem)}
        index={visibleIndex}
        DateRangeConfig={DateRangeConfig}
        is_submitted={is_submitted}
        from={from}
        fromSentBack={fromSentBack}
        fromApproverSentBack={fromApproverSentBack}
        data1={data1}
        currentComparisonResult={currentComparisonResult}
      />
    </Paper>
  );
});

const HotelLineItemsList: React.FC<HotelLineItemsListProps> = ({
  data,
  onChange,
  DateRangeConfig,
  is_submitted,
  from,
  fromSentBack,
  fromApproverSentBack,
  data1,
  currentComparisonResult
}) => {
  const { t } = useTranslation();

  const [items, setItems] = useState<HotelLineItems[]>(data || []);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const hasLocalChanges = useRef(false);

  const isDataEqual = useCallback((arr1: HotelLineItems[], arr2: HotelLineItems[]) => {
    if (arr1.length !== arr2.length) return false;
    return JSON.stringify(arr1) === JSON.stringify(arr2);
  }, []);

  useEffect(() => {
    if (!hasLocalChanges.current && !isDataEqual(data || [], items)) {
      setItems(data || []);
    }
  }, [data, isDataEqual, items]);

  const handleFieldChange = useCallback((index: number, field: keyof HotelLineItems, value: any) => {
    setItems(prevItems => {
      const updatedItems = prevItems.map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      });

      hasLocalChanges.current = true;
      if (onChange) {
        onChange(updatedItems);
      }
      return updatedItems;
    });
  }, [onChange]);

  const handleBillTypeChange = useCallback((index: number, newBillType: string, oldItem: HotelLineItems) => {
    setItems(prevItems => {
      const updatedItems = [...prevItems];

      updatedItems[index] = {
        ...oldItem,
        is_deleted: "Y"
      };


      const newItem: HotelLineItems = {
        ...oldItem,
        bill_type: newBillType,
        is_deleted: "N",
        id: `temp-${Date.now()}`,
        voucher_detail_id: 0
      };


      updatedItems.splice(index + 1, 0, newItem);

      hasLocalChanges.current = true;
      if (onChange) {
        onChange(updatedItems);
      }
      return updatedItems;
    });
  }, [onChange]);

  const openDeleteDialog = useCallback((index: number) => {
    setItemToDelete(index);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (itemToDelete !== null) {
      setItems(prevItems => {
        const updatedItems = prevItems.map((item, i) => {
          if (i === itemToDelete) {
            return { ...item, is_deleted: "Y" };
          }
          return item;
        });

        hasLocalChanges.current = true;
        if (onChange) {
          onChange(updatedItems);
        }
        return updatedItems;
      });
    }
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  }, [itemToDelete, onChange]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  }, []);

  const handleAddItem = useCallback(() => {
    const newItem: HotelLineItems = {
      voucher_detail_id: 0,
      bill_type: '',
      item: null,
      description: '',
      item_date: '',
      amount: '0',
      claimed_amount: '0',
      gst_amount: null,
      cgst_amount: '0',
      sgst_amount: '0',
      sgst_format: '0',
      cgst_format: '0',
      sac_code: '',
      is_liquor: null,
      service_type: '',
      // id: `temp-${crypto.randomUUID()}`,
      id: `temp-${Date.now()}-${Math.random()}`,
      date_format: '',
      amount_format: '0',
      is_deleted: "N",
      old_claimed_amount: "0",
      expense_type_id: 0,
      current_task_approved_amount: '0',
      task_id: '', 
      approved_amount: '0' 
    };

    setItems(prevItems => {
      const updatedItems = [...prevItems, newItem];
      hasLocalChanges.current = true;

      if (onChange) {
        onChange(updatedItems);
      }
      return updatedItems;
    });
  }, [onChange]);


  useEffect(() => {
    const timer = setTimeout(() => {
      if (hasLocalChanges.current) {
        hasLocalChanges.current = false;
      }
    }, 500); 

    return () => clearTimeout(timer);
  }, [data]);


  const visibleItems = React.useMemo(() =>
    items.filter(item => item.is_deleted !== "Y"),
    [items]
  );


  const dialogContent = React.useMemo(() => (
    <Typography>
      Are you sure you want to delete this line item?
    </Typography>
  ), []);

  const dialogActions = React.useMemo(() => (
    <>
      <Button onClick={handleDeleteCancel} color="primary">
        Cancel
      </Button>
      <Button onClick={handleDeleteConfirm} color="error" variant="contained">
        Delete
      </Button>
    </>
  ), [handleDeleteCancel, handleDeleteConfirm]);

  return (
    <Box>
      {visibleItems.map((item, index) => {
        const actualIndex = items.indexOf(item);
        return (
          <MemoizedHotelLineItem
            key={item.id || `item-${actualIndex}`}
            item={item}
            actualIndex={actualIndex}
            visibleIndex={index}
            onFieldChange={handleFieldChange}
            onBillTypeChange={handleBillTypeChange}
            onDelete={openDeleteDialog}
            DateRangeConfig={DateRangeConfig}
            is_submitted={is_submitted}
            from={from}
            fromSentBack={fromSentBack}
            fromApproverSentBack={fromApproverSentBack}
            t={t}
            data1={data1}
            currentComparisonResult={currentComparisonResult}
          />
        );
      })}

      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<AddCircleOutlineIcon />}
          onClick={handleAddItem}
          disabled={fromSentBack || fromApproverSentBack}
        >
          {t("hotelLineItem.AddNewItem")}
        </Button>
      </Box>

      <CustomDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        title={t("selfValidation.EditVouchersDialog.ConfirmDelete")}
        content={dialogContent}
        actions={dialogActions}
      />
    </Box>
  );
};

export default HotelLineItemsList;
