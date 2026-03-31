import React, { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MainCard from "../../../../components/MainCard/MainCard";
import InvoiceTypeHandler from "../../../../components/InvoiceTypeHandler/InvoiceTypeHandler";
import { VoucherExtractedData } from "../../../../intefaces/InvoiceTypeInterface";
import { getTripAccordionData } from '../../../../components/utis/tripDetailsData';
import BasicTripAccordion from "../../../../components/TripAccordian/BasicAccordian";
import { GetDraftTripVoucher } from "../../../../server/api/getVoucherDraftsByTrip";
import { GetVoucherByTrip } from "../../../../server/api/getVouchersByTrip";
import AddInvoiceFab from "./AddMoreInvoice";
import { generateInvoiceDateRangeConfig } from "../../../../components/utis/generateDateRangeConfig";
import { sortByInvoiceDateDesc } from "../../../../components/utis/dateParsingmethod";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { Box, Typography, Chip, Stack } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import UploadStatusBanner from "./Uploadstatusbanner";

// ── BroadcastChannel name — must match ProceedButton ─────────────────────────
const CHANNEL_NAME = 'upload_progress';

export interface LocationState {
    voucher_data: VoucherExtractedData[];
    tripId?: string;
    trip_data?: any;
    path?: string;
    comparisonResult?: any;
    addedBlankVoucherWithDraft?: boolean;
    uploadProgress?: {
        saved: number;
        total: number;
        complete: boolean;
    };
}

interface UploadSummary {
    saved: number;
    total: number;
    complete: boolean;
}

const EditUpdateTripData: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state as LocationState;

    const { tripId, trip_data, path, comparisonResult, addedBlankVoucherWithDraft } = state;

    const enrichVouchers = useCallback(
        (vouchers: VoucherExtractedData[]): VoucherExtractedData[] => {
            const tripIdNum = tripId !== undefined ? Number(tripId) : null;
            return vouchers.map((voucher) => ({
                ...voucher,
                eligibility_type_id: trip_data?.eligibility_type_id ?? 1,
                from_date: trip_data?.from_date ?? null,
                to_date: trip_data?.to_date ?? null,
                trip_id: tripIdNum && tripIdNum !== 0 ? tripIdNum : null,
            }));
        },
        [tripId, trip_data]
    );

    const [voucherData, setVoucherData] = useState<VoucherExtractedData[]>(
        () => enrichVouchers(state?.voucher_data ?? [])
    );

    const [uploadSummary, setUploadSummary] = useState<UploadSummary | null>(
        () => state?.uploadProgress ?? null
    );

    const [alert, setAlert] = useState<{
        open: boolean;
        type: 'success' | 'error' | 'info' | 'warning';
        message: string;
    }>({ open: false, type: 'info', message: '' });

    const showAlert = (type: typeof alert.type, message: string) => {
        setAlert({ open: true, type, message });
    };

    const onAlertClose = () => {
        setAlert((prev) => ({ ...prev, open: false }));
    };

    const enrichRef = useRef(enrichVouchers);
    useEffect(() => { enrichRef.current = enrichVouchers; }, [enrichVouchers]);

    useEffect(() => {
        const channel = new BroadcastChannel(CHANNEL_NAME);

        channel.onmessage = (e: MessageEvent) => {
            const msg = e.data;

            switch (msg.type) {

                case 'UPLOAD_START': {
                    setUploadSummary({
                        saved: 0,
                        total: msg.total,
                        complete: false,
                    });
                    showAlert('info', `Starting upload of ${msg.total} file(s)...`);
                    break;
                }

                case 'FILE_SAVED': {
                    const enriched = enrichRef.current([msg.voucher]);
                    setVoucherData((prev) => {
                        const updated = [...enriched, ...prev];
                        return sortByInvoiceDateDesc(updated) as VoucherExtractedData[];
                    });
                    setUploadSummary((prev) => ({
                        saved: (prev?.saved ?? 0) + 1,
                        total: prev?.total ?? 1,
                        complete: false,
                    }));
                    showAlert('info', `"${msg.voucher.file_name}" uploaded successfully.`);
                    break;
                }

                case 'SNAPSHOT': {
                    const enriched = enrichRef.current(msg.vouchers ?? []);
                    setVoucherData(() =>
                        sortByInvoiceDateDesc(enriched) as VoucherExtractedData[]
                    );
                    // Don't update upload summary if already set by UPLOAD_START
                    // SNAPSHOT is just for voucher data, not for progress tracking
                    break;
                }

                case 'FILE_SKIPPED': {
                    showAlert('warning', `"${msg.filename}" was skipped (unsupported file type).`);
                    break;
                }

                case 'FILE_ERROR': {
                    showAlert('error', `Failed to upload "${msg.filename}": ${msg.message}`);
                    break;
                }

                case 'UPLOAD_COMPLETE': {
                    setUploadSummary({
                        saved: msg.totalSaved,
                        total: msg.totalSaved,
                        complete: true,
                    });
                    showAlert('success', `All files uploaded. ${msg.totalSaved} voucher(s) saved.`);
                    break;
                }

                default:
                    break;
            }
        };

        return () => channel.close();
    }, []);


    const handlegotoUpload = async () => {
        try {
            const trip_id = parseInt(tripId ?? "0", 10);
            const [draftResponse, savedResponse] = await Promise.all([
                GetDraftTripVoucher(trip_id),
                GetVoucherByTrip(trip_id),
            ]);

            if (!draftResponse || !savedResponse) {
                throw new Error("API request failed");
            }

            navigate("/dashboard/expense/progress", {
                state: {
                    trip_data,
                    tripId,
                    draftFileData: draftResponse.data ?? [],
                    savedFileData: savedResponse.data ?? [],
                },
            });
        } catch {
            showAlert('error', 'Failed to load voucher data. Please try again later.');
        }
    };


    const DateRangeConfig = generateInvoiceDateRangeConfig(trip_data);
    const tripAccordionData = getTripAccordionData(trip_data, tripId ?? null);
    const isDisableActionButtons = voucherData.every((v) => v.is_submitted === "Y");
    const showAddFab = Array.isArray(voucherData) &&
        !voucherData.every((v) => v.is_submitted === "Y");

    return (
        <>
            <MainCard sx={{ borderRadius: 0, padding: 0 }}>

                {tripAccordionData && (
                    <BasicTripAccordion
                        title={`${tripAccordionData?.[0]?.columns?.[0]?.value ?? ""} (${tripAccordionData?.[1]?.ccolumns?.[2]?.value ?? ""})`}
                        rowGroups={tripAccordionData
                            .map((group: any) => {
                                if (group.columns) return group;
                                if (group.ccolumns) return { ...group, columns: group.ccolumns };
                                return group;
                            })
                            .filter((group: any) => Array.isArray(group.columns))
                        }
                        expandedProp={true}
                        draftFileData={voucherData}
                        savedFileData={voucherData}
                        voucher_data={voucherData}
                        showCrossButton={false}
                        showBackIcon={true}
                        path={path}
                    />
                )}

                {uploadSummary !== null && (
                    <UploadStatusBanner
                        saved={uploadSummary.saved}
                        total={uploadSummary.total}
                        complete={uploadSummary.complete}
                    />
                )}
                {/* {uploadSummary !== null && (
                    <Box
                        sx={{
                            mx: 2,
                            my: 1,
                            px: 2,
                            py: 1,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: uploadSummary.complete ? 'success.light' : 'primary.light',
                            bgcolor: uploadSummary.complete ? 'success.50' : 'primary.50',
                        }}
                    >
                        <Stack direction="row" alignItems="center" justifyContent="space-between">

                         
                            <Stack direction="row" alignItems="center" spacing={1}>
                                {uploadSummary.complete
                                    ? <CheckCircleOutlineIcon fontSize="small" color="success" />
                                    : <CloudUploadIcon fontSize="small" color="primary" />
                                }
                                <Typography
                                    variant="body2"
                                    fontWeight={500}
                                    color={uploadSummary.complete ? 'success.main' : 'primary.main'}
                                >
                                    {uploadSummary.complete
                                        ? 'All files uploaded successfully'
                                        : 'Uploading in background…'
                                    }
                                </Typography>
                            </Stack>


                            <Chip
                                icon={
                                    uploadSummary.complete
                                        ? <CheckCircleOutlineIcon fontSize="small" />
                                        : <CloudUploadIcon fontSize="small" />
                                }
                                label={`${uploadSummary.saved} done out of ${uploadSummary.total}`}
                                color={uploadSummary.complete ? 'success' : 'primary'}
                                size="small"
                                variant="outlined"
                            />

                        </Stack>
                    </Box>
                )} */}

                <InvoiceTypeHandler
                    stateData={voucherData}
                    DateRangeConfig={DateRangeConfig}
                    isDisableActionButtons={isDisableActionButtons}
                    tripData={trip_data}
                    tripId={tripId ? parseInt(tripId, 10) : undefined}
                    comparisonResult={comparisonResult}
                    addedBlankVoucherWithDraft={addedBlankVoucherWithDraft}
                />

                {showAddFab && <AddInvoiceFab onClick={handlegotoUpload} />}

            </MainCard>

            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={onAlertClose}
            />
        </>
    );
};

export default EditUpdateTripData;