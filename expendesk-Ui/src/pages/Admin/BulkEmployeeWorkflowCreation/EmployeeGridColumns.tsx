// EmployeeGridColumns.tsx
import React from 'react';
import { Typography } from '@mui/material';
import { GridColDef } from '@mui/x-data-grid';
import { TFunction } from 'i18next';

interface RoleInfo {
  role_id: number;
  role_name: string;
  role_description: string;
}

export interface DisplayEmployeeData {
  employee_id: number;
  employee_code: string;
  employee_name: string;
  email_id: string;
  city_id: string | null;
  city_name: string | null;
  grade_id: string | null;
  grade_name: string | null;
  designation_id: string | null;
  designation_name: string | null;
  department_id: string | null;
  department_name: string | null;
  roles: { role_id: number; role_name: string; role_description: string }[];
  role_ids?: number[];
  workflow_steps: {
    employee_workflow_role_id: number;
    step_sequence: number;
    workflow_role_id: number;
    employee_id: number;
    effected_from: string;
    effected_to: string | null;
    is_create: string | null;
  }[];
}

const getLabel = (
  name: string | null | undefined,
  options: { label: string; value: string | number }[],
  id: string | number | null | undefined
): string => {
  if (name) return name;
  if (id == null) return '--';
  const match = options.find((o) => String(o.value) === String(id));
  return match ? match.label : '--';
};

// Strips trailing " Role" (case-insensitive) from role names
const formatRoleName = (roleName: string): string => {
  return roleName.replace(/\s+role$/i, '').trim();
};

interface ColumnOptions {
  cityOptions: { label: string; value: string | number }[];
  gradeOptions: { label: string; value: string | number }[];
  designationOptions: { label: string; value: string | number }[];
  departmentOptions: { label: string; value: string | number }[];
  roleOption: { label: string; value: string | number }[];
  t: TFunction;
}

export const useEmployeeGridColumns = ({
  cityOptions,
  gradeOptions,
  designationOptions,
  departmentOptions,
  roleOption,
  t,
}: ColumnOptions): GridColDef<DisplayEmployeeData>[] => {
  return [
    {
      field: 'employee_name',
      headerName: t('employeeCreation.employeeName'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography variant="body2" fontSize="0.85rem">
          {params.row.employee_name
            ? `${params.row.employee_name} (${params.row.employee_code})`
            : '--'}
        </Typography>
      ),
    },
    {
      field: 'email_id',
      headerName: t('employeeCreation.email'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography fontSize="0.85rem">{params.row.email_id || '--'}</Typography>
      ),
    },
    {
      field: 'city_id',
      headerName: t('employeeCreation.city'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography fontSize="0.85rem">
          {getLabel(params.row.city_name, cityOptions, params.row.city_id)}
        </Typography>
      ),
    },
    {
      field: 'grade_id',
      headerName: t('employeeCreation.grade'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography fontSize="0.85rem">
          {getLabel(params.row.grade_name, gradeOptions, params.row.grade_id)}
        </Typography>
      ),
    },
    {
      field: 'designation_id',
      headerName: t('employeeCreation.designation'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography fontSize="0.85rem">
          {getLabel(params.row.designation_name, designationOptions, params.row.designation_id)}
        </Typography>
      ),
    },
    {
      field: 'department_id',
      headerName: t('employeeCreation.department'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => (
        <Typography fontSize="0.85rem">
          {getLabel(params.row.department_name, departmentOptions, params.row.department_id)}
        </Typography>
      ),
    },
    {
      field: 'roles',
      headerName: t('employeeCreation.roles'),
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params) => {
        let roleNames: string[] = [];

        if (params.row.roles && Array.isArray(params.row.roles) && params.row.roles.length > 0) {
          roleNames = params.row.roles
            .map((role) => (role?.role_name ? formatRoleName(role.role_name) : ''))
            .filter((name) => name !== '');
        } else if (
          params.row.role_ids &&
          Array.isArray(params.row.role_ids) &&
          params.row.role_ids.length > 0
        ) {
          roleNames = params.row.role_ids
            .map((roleId) => {
              const label = getLabel(undefined, roleOption, roleId);
              return label !== '--' ? formatRoleName(label) : '--';
            })
            .filter((name) => name !== '--');
        }

        return (
          <Typography fontSize="0.85rem">
            {roleNames.length > 0 ? roleNames.join(', ') : '--'}
          </Typography>
        );
      },
    },
  ];
};