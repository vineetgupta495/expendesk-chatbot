import React from 'react';
import { Chip } from '@mui/material';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import DataGridTable from '../../../../components/DataGridaTable/DataGridTable'; // adjust path if needed
import { statusMap } from '../../../../config'; // adjust path if needed
import VoucherStatusChip from '../../../Accounts_new/VoucherwiseReport/VoucherStatusChip';
import { formatDateddMMYYYY } from '../../../../components/formatDate';
import { useTranslation } from "react-i18next";
import { formatAmount } from '../../../../components/utis/numberFormate';

interface Props {
    data: any[];
    loading: boolean;
    type: 'trip' | 'nontrip';
}

export default function CategoryReportTable({ data, loading, type }: Props) {
    const {t} =useTranslation();
    const columns: GridColDef[] = [
        {
            field: 'employee_name',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.Employee"),
            minWidth: 120,
        },
        {
            field: 'department_name',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.Department"),
            minWidth: 100,
        },
        {
            field: 'conlidationdate_date_str',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.date"),
            minWidth: 100,
            renderCell: (params: GridRenderCellParams) => (
                <span>{params.value ? (params.value) : 'N/A'}</span>
            ),
        },
        {
            field: 'expense_type',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.ExpenseType"),
            minWidth: 130,
        },

        ...(type === 'trip' ? [{
            field: 'trip_name',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.TripName"),
            minWidth: 120,
            renderCell: (params: GridRenderCellParams) => (
                <span>{params.value || 'N/A'}</span>
            ),
        }] : []),
        {
            field: 'claimed_amount',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.claimed"),
            type: 'number',
            minWidth: 100,
            renderCell: ({ value }) => formatAmount(value),
        },
        {
            field: 'approved_amount',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.approved"),
            type: 'number',
            minWidth: 100,
            renderCell: ({ value }) => formatAmount(value),
        },
        {
            field: 'rejected_amount',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.rejected"),
            type: 'number',
            minWidth: 100,
            renderCell: ({ value }) => formatAmount(value),
        },

        {
            field: 'pendingAmount',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.Pending"),
            type: 'number',
            minWidth: 100,
            renderCell: (params) => {
                if (params.row.status !== "Pending") {
                    return "₹0.00"; // or return "-" if you want blank
                }

                const claimed = Number(params.row.claimed_amount || 0);
                const approved = Number(params.row.approved_amount || 0);
                const rejected = Number(params.row.rejected_amount || 0);
                const pending = claimed - (approved + rejected);
                const pendingAmount = pending > 0 ? pending : 0;

                return `${pendingAmount.toFixed(2)}`;
            },
        },

        {
            field: 'updated_on_str',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.actionDate"),
            minWidth: 120,
            renderCell: (params: GridRenderCellParams) => {
                const fullDateTime = params.value;
                const dateOnly = fullDateTime ? fullDateTime.split(' ')[0] : 'N/A';
                return <span>{dateOnly}</span>;
            },
        },

        {
            field: 'status',
            headerName: t("Approver.ApproverCatDayWiseExpenseReport.table.Action"),
            minWidth: 140,
            renderCell: (params) => {
                const statusLabel = params.value || 'Unknown';
                return <VoucherStatusChip status={statusLabel} />;
            },
        },



    ];

    return (
        <DataGridTable
            rows={data}
            columns={columns}
            getRowId={(row) => row.consolidation_id}
            disableRowSelectionOnClick
            checkboxSelection={false}
            pageSize={5}
            density="compact"
            rowHeight={44}
        />
    );
}
