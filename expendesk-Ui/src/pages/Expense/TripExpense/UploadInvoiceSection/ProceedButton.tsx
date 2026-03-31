import React, { useState, useRef } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../../../services/api';
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import CustomAlert from '../../../../components/Alert/CustomAlert';
import { useTranslation } from 'react-i18next';
import { sortByInvoiceDateDesc } from '../../../../components/utis/dateParsingmethod';
import CustomDialog from '../../../../components/Dialog/CustomDialog';
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
import { useInvalidateVoucherCount, useVoucherCount } from '../../../../layouts/hooks/useVoucherCount';
interface ProceedButtonsProps {
  files: File[];
  onLoadingChange: (loading: boolean) => void;
  tripId?: number;
  tripData?: any;
  draftFileData?: any;
  savedFileData?: any[];
  disabled?: boolean;
  onClick?: () => void;
  comparisonResult?: any;
}

type FileStatus = 'pending' | 'uploading' | 'done' | 'error' | 'skipped';

interface FileProgress {
  name: string;
  status: FileStatus;
  current: number;
  total: number;
}

const CHANNEL_NAME = 'upload_progress';
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

const ProceedButton: React.FC<ProceedButtonsProps> = ({
  files,
  onLoadingChange,
  tripId,
  tripData,
  draftFileData,
  savedFileData,
  comparisonResult,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [fileProgress, setFileProgress] = useState<FileProgress[]>([]);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const maxWithBill = Number(localStorage.getItem("maxWithBill") || 0);
  const { data: voucherCount } = useVoucherCount();
  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
const invalidateVoucherCount = useInvalidateVoucherCount();
  // ✅ Accumulates completed vouchers across SSE events — upserted by voucherId
  const completedVouchersRef = useRef<any[]>([]);
  // ✅ Tracks whether we have already navigated to DataView
  const hasNavigatedRef = useRef(false);

  const [alert, setAlert] = useState<{
    open: boolean;
    type: 'success' | 'error';
    message: string;
  }>({ open: false, type: 'success', message: '' });

  const normalizeFileName = (name: string) =>
    name.trim().toLowerCase().replace(/\s+/g, '');

  const overallProgress = fileProgress.length > 0
    ? (fileProgress.filter(
      (f) => f.status === 'done' || f.status === 'error' || f.status === 'skipped'
    ).length / fileProgress.length) * 100
    : 0;

  /**
   * Upsert a voucher into the ref list by voucherId.
   * Prevents duplicates if 'fileComplete' fires more than once for the same voucher.
   */
  const upsertVoucher = (voucher: any) => {
    const existing = completedVouchersRef.current.findIndex(
      (v) => v.voucher_id === voucher.voucher_id
    );
    if (existing >= 0) {
      // Already present — update in place
      completedVouchersRef.current = completedVouchersRef.current.map((v, i) =>
        i === existing ? voucher : v
      );
    } else {
      completedVouchersRef.current = [...completedVouchersRef.current, voucher];
    }
  };

  const uploadWithSSE = (
    formData: FormData,
    draftList: any[],
    updatedSavedList: any[],
    totalFiles: number
  ): void => {
    const channel = new BroadcastChannel(CHANNEL_NAME);

    // ✅ Read token and tenantId from localStorage directly
    //    (same source api.ts interceptor uses — always fresh)
    const getHeaders = () => ({
      Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
      'X-Tenant-Id': localStorage.getItem('tenantId') ?? '',
    });

    const doFetch = (isRetry = false): void => {
      fetch(`${API_BASE}/api/v1/image/uploadimg`, {
        method: 'POST',
        body: formData,
        headers: getHeaders(), // ✅ Always reads latest token
      })
        .then(async (res) => {

          // ✅ Handle 401 — attempt token refresh once, then retry
          if (res.status === 401 && !isRetry) {
            const refreshToken = localStorage.getItem('refreshToken');
            const tenantId = localStorage.getItem('tenantId');

            // Guard against "undefined" string bug
            if (!refreshToken || refreshToken === 'undefined' || refreshToken === 'null') {
              channel.close();
              setIsUploading(false);
              onLoadingChange(false);
              window.location.href = '/auth/login?reason=session_expired';
              return;
            }

            try {
              const refreshRes = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Refresh-Token': refreshToken,
                  'X-Tenant-Id': tenantId ?? '',
                },
                body: JSON.stringify({}),
              });

              if (!refreshRes.ok) {
                throw new Error('Refresh failed');
              }

              const refreshData = await refreshRes.json();
              localStorage.setItem('token', refreshData.token); // ✅ Update token

              // ✅ Retry original upload with new token
              doFetch(true);
              return;

            } catch {
              channel.close();
              setIsUploading(false);
              onLoadingChange(false);
              window.location.href = '/auth/login?reason=session_expired';
              return;
            }
          }

          if (!res.ok || !res.body) {
            throw new Error(`Upload failed with status ${res.status}`);
          }

          // ✅ SSE stream reading (unchanged)
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          const parseSSEChunk = (chunk: string) => {
            const blocks = (buffer + chunk).split('\n\n');
            buffer = blocks.pop() ?? '';

            for (const block of blocks) {
              const lines = block.split('\n');
              let eventName = '';
              let dataStr = '';

              for (const line of lines) {
                if (line.startsWith('event:')) eventName = line.replace('event:', '').trim();
                if (line.startsWith('data:')) dataStr = line.replace('data:', '').trim();
              }

              if (!eventName || !dataStr) continue;

              try {
                const data = JSON.parse(dataStr);
                handleSSEEvent(eventName, data, draftList, updatedSavedList, channel, totalFiles);
              } catch {
                // malformed JSON — skip silently
              }
            }
          };

          const pump = (): Promise<void> =>
            reader.read().then(({ done, value }) => {
              if (done) {
                channel.close();
                setIsUploading(false);
                onLoadingChange(false);
                return;
              }
              parseSSEChunk(decoder.decode(value, { stream: true }));
              return pump();
            });

          pump().catch((err) => {
            console.error('SSE stream error:', err);
            channel.close();
            setIsUploading(false);
            onLoadingChange(false);
          });
        })
        .catch((err) => {
          console.error('Fetch error:', err);
          channel.close();
          setIsUploading(false);
          onLoadingChange(false);
          setAlert({
            open: true,
            type: 'error',
            message: err?.message ?? 'Something went wrong while uploading files.',
          });
        });
    };

    doFetch(); // ✅ Initial call
  };
  const handleSSEEvent = (
    eventName: string,
    data: any,
    draftList: any[],
    updatedSavedList: any[],
    channel: BroadcastChannel,
    totalFiles: number,
  ) => {
    switch (eventName) {

      case 'progress':
        setFileProgress((prev) =>
          prev.map((f) =>
            f.name === data.filename
              ? { ...f, status: 'uploading', current: data.current, total: data.total }
              : f
          )
        );
        break;

      case 'fileComplete':
        // ✅ Upsert by voucherId — prevents duplicates if event fires more than once
        upsertVoucher(data);
invalidateVoucherCount();  
        // ✅ Update progress UI
        setFileProgress((prev) =>
          prev.map((f) =>
            f.name === data.file_name ? { ...f, status: 'done' } : f
          )
        );

        if (!hasNavigatedRef.current) {
          // ✅ First fileComplete — navigate immediately with at least 1 voucher
          hasNavigatedRef.current = true;

          const mergedData = sortByInvoiceDateDesc([
            ...completedVouchersRef.current,
            ...draftList,
            ...updatedSavedList,
          ]);

          navigate('/dashboard/expense/dataview', {
            state: {
              tripId,
              trip_data: tripData,
              voucher_data: mergedData,
              comparisonResult: comparisonResult ?? null,
              uploadProgress: {
                saved: completedVouchersRef.current.length,
                total: totalFiles,
                complete: false,
              },
            },
          });
        } else {
          // ✅ Subsequent files — DataView already mounted, broadcast to append
          channel.postMessage({ type: 'FILE_SAVED', voucher: data });
        }
        break;

      // ✅ REMOVED: 'snapshot' case — backend no longer sends per-file snapshots.
      //    The full voucher list is now sent only once in the final 'complete' event.

      case 'skipped':
        setFileProgress((prev) =>
          prev.map((f) =>
            f.name === data.filename ? { ...f, status: 'skipped' } : f
          )
        );
        channel.postMessage({ type: 'FILE_SKIPPED', filename: data.filename });
        break;

      case 'error':
        setFileProgress((prev) =>
          prev.map((f) =>
            f.name === data.filename ? { ...f, status: 'error' } : f
          )
        );
        channel.postMessage({
          type: 'FILE_ERROR',
          filename: data.filename,
          message: data.message,
        });
        break;

      case 'complete':
        // ✅ Backend now sends the full voucher array (not { totalSaved: number }).
        //    Use this as the authoritative list for DataView sync.
        const finalVouchers: any[] = Array.isArray(data) ? data : [];
invalidateVoucherCount();  
        channel.postMessage({
          type: 'UPLOAD_COMPLETE',
          // ✅ Send the full list so DataView can replace its state with the
          //    authoritative set — prevents any stale/duplicate items.
          vouchers: finalVouchers,
          totalSaved: finalVouchers.length,
        });

        // ✅ Edge case: complete fired but we never navigated
        //    (e.g. all files were skipped/errored — no fileComplete ever fired)
        if (!hasNavigatedRef.current) {
          hasNavigatedRef.current = true;

          const mergedData = sortByInvoiceDateDesc([
            ...finalVouchers,
            ...draftList,
            ...updatedSavedList,
          ]);

          navigate('/dashboard/expense/dataview', {
            state: {
              tripId,
              trip_data: tripData,
              voucher_data: mergedData,
              comparisonResult: comparisonResult ?? null,
            },
          });
        }
        break;

      default:
        break;
    }
  };

  const handleProceed = async (): Promise<void> => {
    const draftList = draftFileData ?? [];
    const savedList = savedFileData ?? [];

    const existingFileNames = new Set<string>();
    draftList.forEach((item: any) => {
      if (item?.file_name) existingFileNames.add(normalizeFileName(item.file_name));
    });
    savedList.forEach((item: any) => {
      if (item?.file_name) existingFileNames.add(normalizeFileName(item.file_name));
    });

    const existingCount = existingFileNames.size;
    const newFilesCount = files.length;

const liveWithBillCount = voucherCount?.withBillCount ?? 0;

    if (existingCount + newFilesCount + liveWithBillCount > maxWithBill) {
      setLimitDialogOpen(true);
      return;
    }
    const selectedFileNames = files.map((f) => normalizeFileName(f.name));

    if (new Set(selectedFileNames).size !== selectedFileNames.length) {
      setAlert({ open: true, type: 'error', message: 'Duplicate bill detected in selected files.' });
      return;
    }

    const duplicateWithExisting = selectedFileNames.find((name) => existingFileNames.has(name));
    if (duplicateWithExisting) {
      setAlert({ open: true, type: 'error', message: `Bill "${duplicateWithExisting}" already exists.` });
      return;
    }

    if (files.length === 0 && draftList.length === 0 && savedList.length === 0) {
      setAlert({ open: true, type: 'error', message: 'No files to proceed!' });
      return;
    }

    const updatedSavedFileData = savedList.map((item: any) => ({ ...item, is_submitted: 'Y' }));

    if (files.length === 0) {
      const sortedData = sortByInvoiceDateDesc([...draftList, ...updatedSavedFileData]);
      navigate('/dashboard/expense/dataview', {
        state: { tripId, trip_data: tripData, voucher_data: sortedData },
      });
      return;
    }

    // ✅ Reset refs before each upload session
    completedVouchersRef.current = [];
    hasNavigatedRef.current = false;

    setFileProgress(
      files.map((f) => ({
        name: f.name,
        status: 'pending',
        current: 0,
        total: files.length,
      }))
    );

    onLoadingChange(true);
    setIsUploading(true);

    const formData = new FormData();
    files.forEach((f) => formData.append('file', f));
    if (tripId) formData.append('tripId', String(tripId));
    formData.append('employeeId', String(authService.getEmployeeId()));

    // Broadcast upload start to DataView
    const startChannel = new BroadcastChannel(CHANNEL_NAME);
    startChannel.postMessage({ type: 'UPLOAD_START', total: files.length });
    startChannel.close();

    uploadWithSSE(formData, draftList, updatedSavedFileData, files.length);
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3, gap: 2 }}>
        <Box sx={{ width: '50%' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<KeyboardDoubleArrowLeftIcon />}
            onClick={() => navigate('/dashboard')}
            disabled={isUploading}
            fullWidth
          >
            {t('expenseUploadPage.button.goBack')}
          </Button>
        </Box>

        <Box sx={{ width: '50%' }}>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<KeyboardDoubleArrowRightIcon />}
            onClick={handleProceed}
            disabled={isUploading}
            fullWidth
          >
            {isUploading
              ? `${t('expenseUploadPage.button.proceed')} (${Math.round(overallProgress)}%)`
              : t('expenseUploadPage.button.proceed')}
          </Button>
        </Box>
      </Box>

      <CustomAlert
        open={alert.open}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, open: false })}
      />

      <CustomDialog
        open={limitDialogOpen}
        onClose={() => setLimitDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        title={
          <AccessTimeFilledIcon sx={{ color: "#d32f2f", fontSize: 32 }} />
        }
        content={
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              Upload Limit Exceeded
            </Typography>

            <Typography sx={{ color: "#555", mt: 1 }}>
              You have reached the maximum limit for uploading invoices with bills.
              Please contact your administrator or upgrade your plan to continue uploading.
            </Typography>
          </>
        }
        actions={
          <Button
            variant="contained"
            onClick={() => setLimitDialogOpen(false)}
            color="primary"
          >
            OK
          </Button>
        }
      />
    </>
  );
};

export default ProceedButton;