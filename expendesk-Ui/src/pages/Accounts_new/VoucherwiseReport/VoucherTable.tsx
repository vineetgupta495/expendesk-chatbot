import React from 'react';
import { VoucherData } from './VoucherDatatype';
import { useVoucherTableColumns } from './VoucherTableColumns';
import DataGridTable from '../../../components/DataGridaTable/DataGridTable';
import { useTranslation } from 'react-i18next';

interface VoucherTableProps {
  data: VoucherData[];
  onViewVoucher: (voucher: VoucherData) => void;
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];

}

const   VoucherTable: React.FC<VoucherTableProps> = ({ data, onViewVoucher, pagination, pageSize, pageSizeOptions }) => {
  const {t}=useTranslation()
  const columns = useVoucherTableColumns({ onViewVoucher, data,t });

  return (
    <DataGridTable
      rows={data}
      columns={columns}
      getRowId={(row) => row.voucher_id}
      checkboxSelection={false}
      pagination={true}
      pageSize={10}
      pageSizeOptions={[25]}
      rowHeight={40}
      disableRowSelectionOnClick
      sx={{
        overflowX: 'auto',
        '& .MuiDataGrid-virtualScroller': {
          overflowX: 'auto',
        }
      }}
    />
  );
};

export default VoucherTable;