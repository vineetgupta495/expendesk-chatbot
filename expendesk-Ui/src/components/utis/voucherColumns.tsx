import { GridColDef } from '@mui/x-data-grid';
import { parseInitialDate } from './dateParsingmethod';
import { formatToDD_MM_YYYY } from '../formatDate';


export const getVoucherColumns = (
  t: (key: string) => string,
): GridColDef[] => [
    { field: 'id', headerName: t('draftVoucherTable.VoucherId'), width: 150 },
    {
      field: 'invoice_date', headerName: t('draftVoucherTable.InvoiceDate'), flex: 1,
      type: 'date',
      valueGetter: (value: any, row: any) => {
        return parseInitialDate(row.invoice_date);
      },
      valueFormatter: (value: any) => {
        if (value instanceof Date) {
          return formatToDD_MM_YYYY(value);
        }
        return value;
      }
    },
    { field: 'category', headerName: t('draftVoucherTable.InvoiceType'), flex: 1 },

    {
      field: 'amount',
      headerName: t('draftVoucherTable.Total'),
      flex: 1,
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'claimed_amount',
      headerName: t('draftVoucherTable.Claimed'),
      flex: 1,
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'is_manual',
      headerName: t('draftVoucherTable.SupportingBills'),
      width: 130,
      renderCell: (params: any) => <span>{params.value === 'Y' ? "No" : "Yes"}</span>
    },
  ];