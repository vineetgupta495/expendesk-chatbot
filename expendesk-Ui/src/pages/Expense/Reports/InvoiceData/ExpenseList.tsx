import React, { useState } from 'react';
import DataGridTable from '../../../../components/DataGridaTable/DataGridTable';
import VisibilityTwoToneIcon from '@mui/icons-material/VisibilityTwoTone';
import { Chip, IconButton, Box, Tooltip } from '@mui/material';
import VoucherViewDialog from './VoucherViewDialog';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { formatDateddMMYYYY } from '../../../../components/utis/dateParsingmethod';
import { ThemeProvider } from '@emotion/react';
import theme_for_grid from '../../../../components/DataGridaTable/GridTheme';
import { useTranslation } from 'react-i18next';
import { InfoOutlined } from '@mui/icons-material';

interface VoucherTableProps {
  data: VoucherExtractedData[];
  onRefreshNeeded: () => void;
  onAlert?: (type: 'success' | 'error', message: string) => void;
}

const VoucherTable: React.FC<VoucherTableProps> = ({
  data,
  onRefreshNeeded,
  onAlert
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const { t } = useTranslation()
  const vouchers = data;

  const hasExpenseStatus = data.some(
    (item) => item.expense_status === "S" || item.expense_status === "W"
  );

  const hasApproved = data.some(
    (item) => item.expense_status === "A"
  );

  const hasRejected = data.some(
    (item) => item.expense_status === "R"
  );

  // ✅ Add check for recalled vouchers
  const hasRecalled = data.some(
    (item) => item.expense_status === "L"
  );

  const handleViewClick = (row: any) => {
    const rowWithSubmissionFlag = {
      ...row,
      is_submitted: "Y",
    };
    setSelectedRow(rowWithSubmissionFlag);
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedRow(null);
  };

  const columns = [
    {
      field: 'invoice_date',
      headerName: t("invoiceTypehandler.commonFields.InvoiceDate"),
      width: 130,
      renderCell: (params: any) => (
        <span>{formatDateddMMYYYY(params.value)}</span>
      ),
    },
    {
      field: 'invoice_no',
      headerName: t("invoiceTypehandler.commonFields.InvoiceNumber"),
      width: 150,
      renderCell: (params: any) => (
        <span>{params.value ? params.value : '-'}</span>
      ),
    },
    { field: 'invoice_type', headerName: t("invoiceTypehandler.commonFields.InvoiceType"), width: 110 },
    {
      field: 'is_manual',
      headerName: t("draftVoucherTable.SupportingBills"),
      width: 130,
      renderCell: (params: any) => <span>{params.value === 'Y' ? 'No' : 'Yes'}</span>,
    },
    {
      field: 'total_amount',
      headerName: t("draftVoucherTable.Total"),
      width: 80,
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'claimed_amount',
      headerName: t("draftVoucherTable.Claimed"),
      width: 80,
       renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'trip_name',
      headerName: t("common.tripName"),
      width: 150,
      renderCell: (params: any) => (
        <span>{params.value ? params.value : '-'}</span>
      ),
    },
    {
      field: 'voucher_status',
      headerName: t("expenseReport.VoucherStatus"),
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => {
        const status = params.row.expense_status;
        const comments = params.row.workflow_comments;
        const recallReason = params.row.reason_deleted;

        let label = '';
        let color:
          | 'default'
          | 'primary'
          | 'secondary'
          | 'error'
          | 'info'
          | 'success'
          | 'warning' = 'default';

        switch (status) {
          case null:
            label = 'Draft';
            color = 'warning';
            break;
          case 'S':
            label = 'In Process';
            color = 'info';
            break;
          case 'P':
            label = 'Partially Approved';
            color = 'primary';
            break;
          case 'W':
            label = 'In Process';
            color = 'info';
            break;
          case 'A':
            label = 'Approved';
            color = 'success';
            break;
          case 'R':
            label = 'Rejected';
            color = 'error';
            break;
          case 'Q':
            label = 'Queried';
            color = 'secondary';
            break;
          case 'L':
            label = 'Recalled';
            color = 'warning';
            break;
          default:
            return null;
        }
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Chip label={label} color={color} size="small" />

            {/* 🔴 Info icon for Rejected */}
            {status === 'R' && (
              <Tooltip
                title={comments || 'No rejection comments'}
                arrow
                placement="top"
              >
                <InfoOutlined
                  fontSize="small"
                  sx={{
                    cursor: 'pointer',
                    color: 'error.main',
                  }}
                />
              </Tooltip>
            )}

            {/* 🟠 Info icon for Recalled */}
            {status === 'L' && (
              <Tooltip
                title={recallReason || 'No recall reason provided'}
                arrow
                placement="top"
              >
                <InfoOutlined
                  fontSize="small"
                  sx={{
                    cursor: 'pointer',
                    color: 'warning.main',
                  }}
                />
              </Tooltip>
            )}
          </Box>
        );
      },
    },
  ];

  if (hasApproved) {
    columns.push({
      field: 'approved_amount',
      headerName: t("expenseReport.dropDown.Approved"),
      width: 90,
      renderCell: (params: any) => (
        params.value ? <>{params.value}</> : <>-</>
      ),
    });
  }

  if (hasExpenseStatus) {
    columns.push({
      field: 'next_approver',
      headerName: t("expenseReport.WaitingFor"),
      width: 230,
      renderCell: (params: any) => {
        const { next_approver, approver_step_sequence } = params.row;

        let displayText = ' - ';
        if (next_approver) {
          displayText = `${next_approver} (Level - ${approver_step_sequence || '-'})`;
        }

        return (
          <Box sx={{ width: '100%', pr: 1 }}>
            <div
              style={{
                fontWeight: 600,
              }}
            >
              {displayText}
            </div>
          </Box>
        );
      },
    });
  }

  if (hasApproved || hasRejected) {
    columns.push(
      {
        field: 'approved_by',
        headerName: t("expenseReport.ProcessedBy"),
        width: 150,
        renderCell: (params: any) => (
          <span>{params.value ? params.value : '-'}</span>
        ),
      },
      {
        field: 'executed_on',
        headerName: t("expenseReport.ProcessedOn"),
        width: 120,
        renderCell: (params: any) => (
          <span>{params.value ? formatDateddMMYYYY(params.value) : '-'}</span>
        ),
      }
    );
  }

  columns.push({
    field: 'view',
    headerName: t("selfValidation.EditVouchersDialog.View"),
    width: 100,
    sortable: false,
    filterable: false,
    renderCell: (params: any) => (
      <IconButton
        color="primary"
        onClick={() => handleViewClick(params.row)}
        size="small"
      >
        <VisibilityTwoToneIcon />
      </IconButton>
    ),
  });

  const getRowId = (row: any) => row.voucher_id || row.draft_voucher_id;

  return (
    <>
      <ThemeProvider theme={theme_for_grid}>
        <DataGridTable
          rows={vouchers}
          columns={columns}
          getRowId={getRowId}
          checkboxSelection={false}
          disableRowSelectionOnClick
          pagination={true}
          pageSize={10}
          pageSizeOptions={[25]}
        />
      </ThemeProvider>
      <VoucherViewDialog
        open={openDialog}
        onClose={handleDialogClose}
        data={selectedRow}
        onAlert={(type, message) => {
          onAlert?.(type, message);
          if (type === 'success') {
            onRefreshNeeded();
          }
        }}
        onRefreshData={onRefreshNeeded}
      />
    </>
  );
};

export default VoucherTable;