import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataGridTable from '../../../../components/DataGridaTable/DataGridTable';
import VisibilityTwoToneIcon from '@mui/icons-material/VisibilityTwoTone';
import LaunchIcon from '@mui/icons-material/Launch';
import { Chip, IconButton, Box, useTheme, Tooltip } from '@mui/material';
import VoucherViewDialog from './VoucherViewDialog';
import { VoucherExtractedData } from '../../../../intefaces/InvoiceTypeInterface';
import { formatDateddMMYYYY } from '../../../../components/utis/dateParsingmethod';
import { useTranslation } from "react-i18next";
import { PostQueriesByTaskId } from '../../../../server/api/postQueriesByTaskId';
import ChatTwoToneIcon from '@mui/icons-material/ChatTwoTone';
import TabbedQueryViewer from '../../../../components/InvoiceExtractedDataFormats/Formats/Component/TabbedQueryViewer';
import CustomDialog from '../../../../components/Dialog/CustomDialog';
import { InfoOutlined } from '@mui/icons-material';

interface VoucherTableProps {
  data: VoucherExtractedData[];
  onRefreshNeeded: () => void;
  onAlert?: (type: 'success' | 'error', message: string) => void;
  fromStatuscard?: boolean;
}

const VoucherTable: React.FC<VoucherTableProps> = ({
  data,
  onRefreshNeeded,
  onAlert,
  fromStatuscard
}) => {
  console.log("Rendering VoucherTable with data:", data);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [queries, setQueries] = React.useState<any[]>([]);
  const [queriesPrev, setQueriesPrev] = React.useState<any[]>([]);
  const [isQueryFetchComplete, setIsQueryFetchComplete] = React.useState(false);
  const [openQueryDialog, setOpenQueryDialog] = React.useState(false);

  const vouchers = data;
  console.log("vouchers", vouchers);

  const hasApproved = data.some(
    (item) => item.expense_status === "A"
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

  const handleNavigateToTrip = (tripId: string) => {
    navigate('/Approverdashboard/approver/pending-list', {
      state: { trip_id: tripId }
    });
  };

  const transformAndSortQueries = (data: any[]): any[] => {
    return data
      .flatMap((task: any) =>
        (task.queries as any[]).map((query: any) => ({
          query_id: query.query_id,
          task_id: task.task_id,
          query_text: query.query_text,
          query_response: query.query_response,
          query_by: query.query_by,
          query_on: query.query_on,
          response_by: query.response_by,
          response_on: query.response_on,
        }))
      )
      .sort((a, b) => a.query_id - b.query_id);
  };

  const columns = [
    {
      field: 'employee_name',
      headerName: t("voucherWiseExpenseReport.table.employeeName"),
      width: 100
    },
    {
      field: 'invoice_date',
      headerName: t("voucherWiseExpenseReport.table.invoiceDate"),
      width: 130,
      renderCell: (params: any) => (
        <span>{formatDateddMMYYYY(params.value)}</span>
      ),
    },
    {
      field: 'invoice_type',
      headerName: t("voucherWiseExpenseReport.table.invoiceType"),
      width: 110
    },
    {
      field: 'is_manual',
      headerName: t("voucherWiseExpenseReport.table.supportingBills"),
      width: 150,
      renderCell: (params: any) => <span>{params.value === 'Y' ? 'No' : 'Yes'}</span>,
    },
    {
      field: 'trip_name',
      headerName: t("voucherWiseExpenseReport.table.tripName"),
      width: 150,
      renderCell: (params: any) => (
        <span>{params.value ? params.value : '-'}</span>
      ),
    },
    {
      field: 'total_amount',
      headerName: t("voucherWiseExpenseReport.table.totalAmount"),
      width: 80,
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'claimed_amount',
      headerName: t("voucherWiseExpenseReport.table.claimedAmount"),
      width: 80,
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'voucher_status',
      headerName: t("voucherWiseExpenseReport.table.status"),
      width: 100,
      renderCell: (params: any) => {
        const status = params.row.expense_status;
        const comments = params.row.workflow_comments;
        const reasonDeleted = params.row.reason_deleted;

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
            if (!params.row.task_id && !params.row.next_task_id) {
              label = 'In Process';
              color = 'info';
            } else {
              label = 'Queried';
              color = 'secondary';
            }
            break;
          case 'X':
            label = 'Recalled';
            color = 'warning';
            break;
          case 'B': // ✅ Sent Back
            label = 'Sent Back';
            color = 'warning';
            break;
          case 'C': // ✅ Replied
            label = 'Replied';
            color = 'info';
            break;
          default:
            return null;
        }

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Chip label={label} color={color} size="small" />

            {/* Info icon for Rejected — shows workflow_comments */}
            {status === 'R' && (
              <Tooltip
                title={comments || 'No rejection comments'}
                arrow
                placement="top"
              >
                <InfoOutlined
                  fontSize="small"
                  sx={{ cursor: 'pointer', color: 'error.main' }}
                />
              </Tooltip>
            )}

            {/* Info icon for Recalled — shows reason_deleted */}
            {status === 'X' && (
              <Tooltip
                title={reasonDeleted || 'No recall reason provided'}
                arrow
                placement="top"
              >
                <InfoOutlined
                  fontSize="small"
                  sx={{ cursor: 'pointer', color: 'warning.dark' }}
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
      headerName: t("voucherWiseExpenseReport.table.approvedAmount"),
      width: 90,
      renderCell: (params: any) => (
        params.row.expense_status === "A" && Number(params.value) > 0
          ? <>{params.value}</>
          : <>-</>
      ),
    });
  }

  columns.push({
    field: 'next_approver',
    headerName: t("voucherWiseExpenseReport.table.NextApprover"),
    width: 180,
    renderCell: (params: any) => {
      const { next_approver, approver_step_sequence } = params.row;

      if (next_approver && approver_step_sequence) {
        return (
          <Box
            sx={{
              whiteSpace: 'normal',
              wordWrap: 'break-word',
              fontSize: '0.8rem',
              fontWeight: 500,
              color: '#1976d2',
            }}
          >
            {next_approver} (Level {approver_step_sequence})
          </Box>
        );
      }

      return <span>-</span>;
    },
  });

  columns.push({
    field: 'details',
    headerName: t("voucherWiseExpenseReport.table.details"),
    width: 320,
    renderCell: (params: any) => {
      const {
        expense_status,
        approved_by,
        executed_on,
        next_approver,
        approver_step_sequence,
        query_by,
        query_to
      } = params.row;

      let content: React.ReactNode;

      switch (expense_status) {
        case 'A':
          content = (
            <div>Approved By {approved_by || '-'} On {executed_on ? formatDateddMMYYYY(executed_on) : '-'}</div>
          );
          break;

        case 'R':
          content = (
            <div>Rejected By {approved_by || '-'} On {executed_on ? formatDateddMMYYYY(executed_on) : '-'}</div>
          );
          break;

        case 'S':
        case 'W':
          content = (
            <div>
              Waiting For{' '}
              {next_approver
                ? `${next_approver} (Level ${approver_step_sequence || '-'})`
                : '-'}
            </div>
          );
          break;

        case 'Q':
          if (params.row.task_id || params.row.next_task_id) {
            content = (
              <Tooltip title="View Query Details">
                <IconButton
                  size="small"
                  onClick={async () => {
                    try {
                      setIsQueryFetchComplete(false);

                      let newQueries: any[] = [];
                      let newQueriesPrev: any[] = [];

                      if (params.row.task_id) {
                        const response1 = await PostQueriesByTaskId({ task_id: params.row.task_id });
                        newQueries = transformAndSortQueries(response1.data);
                      }

                      if (params.row.next_task_id) {
                        const response2 = await PostQueriesByTaskId({ task_id: params.row.next_task_id });
                        newQueriesPrev = transformAndSortQueries(response2.data);
                      }

                      setQueries(newQueriesPrev);
                      setQueriesPrev(newQueries);

                      setIsQueryFetchComplete(true);
                      setOpenQueryDialog(true);

                    } catch (err) {
                      console.error("Error fetching queries:", err);
                      setIsQueryFetchComplete(true);
                    }
                  }}
                >
                  <ChatTwoToneIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            );
          } else if (!query_by && !query_to) {
            content = (
              <div>
                Waiting For{' '}
                {next_approver
                  ? `${next_approver} (Level ${approver_step_sequence || '-'})`
                  : '-'}
              </div>
            );
          } else {
            content = (
              <div>
                Queried By {query_by || '-'} To {query_to || '-'}
              </div>
            );
          }
          break;

        case 'X':
          content = <div>-</div>;
          break;

        case 'B': // ✅ Sent Back — show who sent it back and when
          content = (
            <div>
              Sent Back By {approved_by || '-'} On {executed_on ? formatDateddMMYYYY(executed_on) : '-'}
            </div>
          );
          break;

        case 'C': // ✅ Replied — show who replied and when
          content = (
            <div>
              Replied By {approved_by || '-'} On {executed_on ? formatDateddMMYYYY(executed_on) : '-'}
            </div>
          );
          break;

        default:
          content = <div>-</div>;
      }

      return (
        <Box
          sx={{
            whiteSpace: 'normal',
            wordWrap: 'break-word',
            fontSize: '0.8rem',
            fontWeight: 500,
          }}
        >
          {content}
        </Box>
      );
    },
  });

  // Add navigation column when fromStatuscard is true
  if (fromStatuscard) {
    columns.push({
      field: 'navigate',
      headerName: t("voucherWiseExpenseReport.table.goToTrip"),
      width: 100,
      renderCell: (params: any) => {
        const { expense_status, next_approver } = params.row;

        const isDisabled =
          (expense_status === 'A' || expense_status === 'R' || expense_status === 'X') &&
          !next_approver;

        return (
          <Tooltip title={isDisabled ? "Not available for completed vouchers" : "Go to Approval"}>
            <span>
              <IconButton
                color="primary"
                onClick={() => handleNavigateToTrip(params.row.trip_id)}
                size="small"
                disabled={isDisabled}
              >
                <LaunchIcon />
              </IconButton>
            </span>
          </Tooltip>
        );
      },
    });
  }

  columns.push({
    field: 'view',
    headerName: t("voucherWiseExpenseReport.table.view"),
    width: 100,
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
    <Box
      sx={{
        '& .MuiDataGrid-root': {
          border: 'none',
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          backgroundColor: theme.palette.background.paper,
          '& .MuiDataGrid-columnHeaders': {
            background: `linear-gradient(100deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}10)`,
            borderBottom: `2px solid ${theme.palette.primary.main}30`,
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.75rem',
            color: theme.palette.primary.dark,
          },
        },
      }}
    >
      <DataGridTable
        rows={vouchers}
        columns={columns}
        getRowId={getRowId}
        checkboxSelection={false}
        disableRowSelectionOnClick
        pagination={true}
        pageSize={10}
        pageSizeOptions={[25]}
        rowHeight={60}
      />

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

      <CustomDialog
        open={openQueryDialog}
        onClose={() => setOpenQueryDialog(false)}
        title="Voucher Query Conversation"
        fullWidth
        maxWidth="sm"
        titleBarColor={theme.palette.primary.main}
        content={
          <TabbedQueryViewer
            queries={queries ?? []}
            queriesPrev={queriesPrev ?? []}
            tripName={""}
            answer={""}
            onAnswerChange={() => { }}
            isQueryFetchComplete={isQueryFetchComplete}
            onSend={() => { }}
            fromSubmitter={false}
            readOnly={true}
          />
        }
      />
    </Box>
  );
};

export default VoucherTable;