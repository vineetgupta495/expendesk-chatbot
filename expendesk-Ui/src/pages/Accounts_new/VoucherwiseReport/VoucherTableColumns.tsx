
import { GridColDef } from '@mui/x-data-grid';
import { IconButton } from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { VoucherData } from './VoucherDatatype';
import VoucherStatusChip from './VoucherStatusChip';
import { formatDateddMMYYYY } from '../../../components/utis/dateParsingmethod';
import { statusMap } from '../../../config';
import { authService } from '../../../services/api';

interface VoucherTableColumnsProps {
    onViewVoucher: (voucher: VoucherData) => void;
    data: VoucherData[];
    t: any
}

export const useVoucherTableColumns = ({
    onViewVoucher,
    data,
    t
}: VoucherTableColumnsProps): GridColDef[] => {

    const hasTotalAmount = data?.some(item => item.total_amount != null);
    const hasClaimedAmount = data?.some(item => item.claimed_amount != null);

    const roles = authService.getListOfRole();

    console.log("roles", roles)
    const isAccounts = roles?.includes("ROLE_ACCOUNTS");

    const columns: GridColDef[] = [
        {
            field: 'employee',
            headerName: t('account.EmployeeDetails'),
            width: 150,
            renderCell: (params) => {
                const name = params.row.employee_name || '';
                const code = params.row.employee_code || '';
                return <span>{`${name} (${code})`}</span>;
            },
        },
        {
            field: 'department_name',
            headerName: t('account.Department'),
            renderCell: (params) => <span>{params.value || '—'}</span>,
        },
        {
            field: 'expense_type_name',
            headerName: t('account.Category'),
            renderCell: (params) => <span>{params.value || '—'}</span>,
        },
        {
            field: 'has_image',
            headerName: t('account.SupportingBills'),
            width: 150,
            renderCell: (params) => <span>{params.value === 'Y' ? 'Yes' : 'No'}</span>,
        },
        {
            field: 'trip_name',
            headerName: t('account.TripName'),
            width: 130,
            renderCell: (params) => <span>{params.value || '-'}</span>,
        },
        {
            field: 'invoice_no',
            headerName: t('account.InvoiceNo'),
            renderCell: (params) => <span>{params.value || '-'}</span>,
        },
        {
            field: 'invoice_date',
            headerName: t('account.InvoiceDate'),
            width: 110,
            renderCell: (params) => (
                <span>{params.value ? formatDateddMMYYYY(params.value) : 'N/A'}</span>
            ),
        },
    ];

    if (hasTotalAmount) {
        columns.push({
            field: 'total_amount',
            headerName: t('account.Total'),
            type: 'number',
            renderCell: (params) => (
                <span>{params.value ?? 0}</span>
            ),
        });
    }


    if (hasClaimedAmount) {
        columns.push({
            field: 'claimed_amount',
            headerName: t('account.Claimed'),
            type: 'number',
            renderCell: (params) => (
                <span>{params.value ?? 0}</span>
            ),
        });
    }

    columns.push(
        {
            field: 'approved_amount',
            headerName: t('account.Approved'),
            type: 'number',
            renderCell: (params) => (
                <span>{params.value ?? 0}</span>
            ),
        },
        {
            field: 'executed_by',
            headerName: isAccounts ? t('account.ApprovedBy') : t('account.ActionedBy'),
            width: 120,
            renderCell: (params) => <span>{params.value || '—'}</span>,
        },
        {
            field: 'executed_on',
            headerName: isAccounts ? t('account.ApprovedOn') : t('account.ActionedOn'),
            width: 110,
            renderCell: (params) => (
                <span>{params.value ? formatDateddMMYYYY(params.value) : 'N/A'}</span>
            ),
        },
        {
            field: 'expense_status',
            headerName: t('account.Status'),
            renderCell: (params) => {
                const statusLabel = statusMap[params.value] || 'Unknown';
                return <VoucherStatusChip status={statusLabel} />;
            },
        },
        {
            field: 'actions',
            headerName: t('account.Actions'),
            width: 70,
            sortable: false,
            renderCell: (params) => (
                <IconButton
                    color="primary"
                    onClick={() => onViewVoucher(params.row)}
                    size="small"
                >
                    <Visibility />
                </IconButton>
            ),
        }
    );

    return columns;
};
