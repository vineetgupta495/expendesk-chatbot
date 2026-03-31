import { memo } from 'react';
import { DataGrid, GridColDef, GridRowSelectionModel, GridCallbackDetails } from '@mui/x-data-grid';
import { Box } from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';

interface DataGridTableProps {
  rows: any[];
  columns: GridColDef[];
  getRowId?: (row: any) => any;
  checkboxSelection?: boolean;
  rowSelectionModel?: GridRowSelectionModel;
  onRowSelectionModelChange?: (
    rowSelectionModel: GridRowSelectionModel,
    details: GridCallbackDetails
  ) => void;
  sx?: SxProps<Theme>;
  onRowClick?: (params: any) => void;
  disableRowSelectionOnClick?: boolean;
  rowHeight?: number;
  // ✅ New: support dynamic row heights
  getRowHeight?: (params: any) => number | 'auto' | null | undefined;
  getEstimatedRowHeight?: (params: any) => number;
  disableVirtualization?: boolean;
  density?: 'compact' | 'standard' | 'comfortable';
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  isRowSelectable?: (row: any) => boolean;
  headerFontSize?: string;
  headerMinHeight?: string;
  paginationHeight?: string;
  getRowClassName?: (params: any) => string;
  isHeaderCheckboxDisabled?: boolean;
}

const DataGridTable = memo<DataGridTableProps>(({
  rows,
  columns,
  sx,
  checkboxSelection = false,
  rowSelectionModel,
  isRowSelectable,
  onRowSelectionModelChange,
  onRowClick,
  disableRowSelectionOnClick = false,
  getRowId,
  rowHeight = 52,
  getRowHeight,
  getEstimatedRowHeight,
  disableVirtualization = false,
  density = 'compact',
  pageSize = 25,
  pageSizeOptions = [10, 25, 50, 100],
  headerFontSize = '0.875rem',
  headerMinHeight = '40px',
  paginationHeight = '30px',
  getRowClassName,
  isHeaderCheckboxDisabled,
}) => {

  return (
    <Box sx={{ width: '100%', mt: 2 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        // ✅ If getRowHeight is provided, use it (enables auto/dynamic heights).
        // Otherwise fall back to the fixed rowHeight prop.
        rowHeight={getRowHeight ? undefined : rowHeight}
        getRowHeight={getRowHeight}
        getEstimatedRowHeight={getEstimatedRowHeight}
        density={density}
        disableVirtualization={disableVirtualization}
        isRowSelectable={isRowSelectable}
        initialState={{
          pagination: {
            paginationModel: { pageSize, page: 0 },
          },
        }}
        pagination
        pageSizeOptions={pageSizeOptions}

        disableColumnMenu={false}
        disableColumnSelector={false}
        disableDensitySelector={false}
        hideFooterSelectedRowCount={false}

        sortingOrder={['asc', 'desc']}
        disableColumnResize={false}

        getRowId={getRowId}
        checkboxSelection={checkboxSelection}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={onRowSelectionModelChange}
        onRowClick={onRowClick}
        disableRowSelectionOnClick={disableRowSelectionOnClick}
        getRowClassName={getRowClassName}

        sx={{
          '& .MuiDataGrid-main': { overflow: 'hidden' },
          '& .MuiDataGrid-virtualScroller': { overflow: 'auto' },
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'grey.200',
            color: 'secondary.main',
            fontWeight: 600,
            position: 'sticky',
            top: 0,
            zIndex: 1,
            fontSize: headerFontSize,
            minHeight: `${headerMinHeight} !important`,
          },
          ...(isHeaderCheckboxDisabled && {
            '& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root': {
              opacity: 0.4,
              pointerEvents: 'none',
              cursor: 'not-allowed',
            },
          }),
          '& .MuiDataGrid-cell': {
            fontSize: '14px',
            // ✅ Required when using getRowHeight="auto" so content isn't clipped
            ...(getRowHeight && {
              alignItems: 'center',
              display: 'flex',
            }),
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 'bold',
            fontSize: headerFontSize,
          },
          '& .MuiDataGrid-row': {
            '&:hover': { backgroundColor: 'action.hover', cursor: 'pointer' },
            '&.Mui-selected': {
              backgroundColor: 'primary.light',
              '&:hover': { backgroundColor: 'primary.light' },
            },
          },
          '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': { width: '8px', height: '8px' },
          '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-track': { background: 'transparent' },
          '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb': {
            background: 'grey.400',
            borderRadius: '4px',
          },
          '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb:hover': { background: 'grey.600' },
          '& .MuiDataGrid-footerContainer': {
            height: paginationHeight,
            minHeight: paginationHeight,
            padding: '2px 4px',
            overflow: 'hidden',
          },
          '& .MuiTablePagination-root': { padding: '0px', minHeight: paginationHeight, height: paginationHeight },
          '& .MuiTablePagination-toolbar': { minHeight: paginationHeight, height: paginationHeight, padding: '0px 4px' },
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
            margin: '0px 4px',
            fontSize: '0.75rem',
            lineHeight: '1.2',
          },
          '& .MuiTablePagination-select': { paddingTop: '2px', paddingBottom: '2px', fontSize: '0.75rem' },
          '& .MuiTablePagination-actions': { marginLeft: '8px' },
          '& .MuiTablePagination-actions .MuiIconButton-root': { padding: '2px', fontSize: '0.875rem' },
          ...(sx as any),
        }}
      />
    </Box>
  );
});

DataGridTable.displayName = 'DataGridTable';

export default DataGridTable;