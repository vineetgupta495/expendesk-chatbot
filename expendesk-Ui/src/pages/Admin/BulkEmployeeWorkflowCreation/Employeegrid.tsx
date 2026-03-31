import React, { useMemo } from 'react';
import { Box, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import DataGridTable from '../../../components/DataGridaTable/DataGridTable';
import { DisplayEmployeeData } from './EmployeeGridColumns';

interface EmployeeGridProps {
  employees: DisplayEmployeeData[];
  filteredEmployees: (employees: DisplayEmployeeData[]) => DisplayEmployeeData[];
  columns: GridColDef<DisplayEmployeeData>[];
  selectedEmployeeIds: GridRowSelectionModel;
  loadingEmployees: boolean;
  filterName: string;
  filterDesignation: string;
  filterDepartment: string;
  onFilterNameChange: (val: string) => void;
  onFilterDesignationChange: (val: string) => void;
  onFilterDepartmentChange: (val: string) => void;
  onSelectionChange: (newSelection: GridRowSelectionModel) => void;
}

const EmployeeGrid = ({
  employees,
  filteredEmployees,
  columns,
  selectedEmployeeIds,
  loadingEmployees,
  filterName,
  filterDesignation,
  filterDepartment,
  onFilterNameChange,
  onFilterDesignationChange,
  onFilterDepartmentChange,
  onSelectionChange,
}: EmployeeGridProps) => {

  // Memoize filtered rows so the grid doesn't remount rows unnecessarily,
  // which would cause checked/disabled rows to lose their visual state
  const rows = useMemo(
    () => filteredEmployees(employees),
    [employees, filteredEmployees]
  );

  const textFieldSx = {
    width: 200,
    '& .MuiOutlinedInput-root': {
      fontSize: '0.85rem',
      '&:hover fieldset': { borderColor: '#004d61' },
      '&.Mui-focused fieldset': { borderColor: '#004d61' },
    },
  };

  const searchAdornment = (
    <InputAdornment position="start">
      <SearchIcon sx={{ fontSize: '1rem', color: '#004d61' }} />
    </InputAdornment>
  );

  return (
    <Box>
      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search by employee name"
          value={filterName}
          onChange={(e) => onFilterNameChange(e.target.value)}
          InputProps={{ startAdornment: searchAdornment }}
          sx={textFieldSx}
        />
        <TextField
          size="small"
          placeholder="Search by designation"
          value={filterDesignation}
          onChange={(e) => onFilterDesignationChange(e.target.value)}
          InputProps={{ startAdornment: searchAdornment }}
          sx={textFieldSx}
        />
        <TextField
          size="small"
          placeholder="Search by department"
          value={filterDepartment}
          onChange={(e) => onFilterDepartmentChange(e.target.value)}
          InputProps={{ startAdornment: searchAdornment }}
          sx={textFieldSx}
        />
      </Box>

      {/* Data Grid */}
      <DataGridTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.employee_id}
        pageSize={5}
        pageSizeOptions={[5, 10]}
        checkboxSelection
        rowSelectionModel={selectedEmployeeIds}
        onRowSelectionModelChange={onSelectionChange}
        disableRowSelectionOnClick={false}
        isRowSelectable={(params) =>
          !(params.row.workflow_steps && params.row.workflow_steps.length > 0)
        }
        getRowClassName={(params) =>
          params.row.workflow_steps && params.row.workflow_steps.length > 0
            ? 'row-disabled'
            : ''
        }
        sx={{
          border: '1px solid #e0e0e0',
          borderRadius: '6px',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f1f5f9',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            color: '#004d61',
            borderBottom: '1px solid #ddd',
          },
          '& .MuiDataGrid-cell': {
            fontSize: '0.85rem',
            color: '#333',
            borderBottom: '1px solid #f0f0f0',
          },
          '& .MuiDataGrid-row': {
            '&:hover': { backgroundColor: '#f9fafb' },
          },
          '& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root': { color: '#004d61' },
          '& .MuiDataGrid-cellCheckbox .MuiCheckbox-root': { color: '#004d61' },
          '& .MuiDataGrid-row.Mui-selected': {
            backgroundColor: '#e8f4f8',
            '&:hover': { backgroundColor: '#d6ecf5' },
          },
          '& .row-disabled': {
            opacity: 0.5,
            pointerEvents: 'none',
            backgroundColor: '#f5f5f5',
            '&.Mui-selected': { backgroundColor: '#dde8ec' },
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid #ddd',
            backgroundColor: '#fafafa',
            fontSize: '0.8rem',
          },
          '& .MuiTablePagination-root': { fontSize: '0.8rem' },
        }}
      />
    </Box>
  );
};

export default EmployeeGrid;