import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Button,
} from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import DataGridTable from "../../../components/DataGridaTable/DataGridTable";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { GetTrialNotStartedClients } from "../../../server/api/getTrialList";
import { PostSendTrialMail } from "../../../server/api/postSendTrialMail";


interface TrialTenant {
    client_id: number;
    client_code: string | null;
    client_name: string;
    email_id: string;
    contact_person_name: string;
}

const TrialTenantList: React.FC = () => {
    const [rows, setRows] = useState<TrialTenant[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [mailLoadingId, setMailLoadingId] = useState<number | null>(null);

    const [alert, setAlert] = useState({
        open: false,
        type: "error" as "success" | "error",
        message: "",
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await GetTrialNotStartedClients();
            setRows(response.data);
        } catch (error) {
            setAlert({
                open: true,
                type: "error",
                message: "Failed to load trial tenants.",
            });
        } finally {
            setLoading(false);
        }
    };

    // Fetch Data
    useEffect(() => {
        fetchData();
    }, []);

    // ✅ Send Mail Handler
    const handleSendMail = async (clientId: number) => {
        try {
            setMailLoadingId(clientId);

            const response = await PostSendTrialMail(clientId);

            setAlert({
                open: true,
                type: "success",
                message: response?.data || "Mail sent successfully!",
            });

            // ✅ refresh table
            fetchData();
        } catch (error: any) {
            setAlert({
                open: true,
                type: "error",
                message:
                    error?.response?.data || "Failed to send mail.",
            });
        } finally {
            setMailLoadingId(null);
        }
    };

    const columns: GridColDef[] = [
        {
            field: "client_code",
            headerName: "Client Code",
            width: 150,
            renderCell: (params) => params.value ?? "—",
        },
        {
            field: "client_name",
            headerName: "Client Name",
            width: 220,
            flex: 1,
        },
        {
            field: "email_id",
            headerName: "Company Email",
            width: 220,
            flex: 1,
        },
        {
            field: "contact_person_name",
            headerName: "Contact Person",
            width: 180,
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 150,
            sortable: false,
            renderCell: (params) => (
                <Button
                    variant="contained"
                    size="small"
                    onClick={() => handleSendMail(params.row.client_id)}
                    disabled={mailLoadingId === params.row.client_id}
                >
                    {mailLoadingId === params.row.client_id
                        ? "Sending..."
                        : "Send Mail"}
                </Button>
            ),
        },
    ];

    return (
        <Box sx={{ height: "100vh", p: 3, bgcolor: "#fafafa" }}>
            <Typography
                variant="h6"
                fontWeight="bold"
                sx={{ mb: 2, color: "primary.main" }}
            >
                Trial List
            </Typography>

            <Box
                sx={{
                    backgroundColor: "#ffffff",
                    borderRadius: 2,
                    boxShadow: 2,
                    p: 2,
                }}
            >
                {loading ? (
                    <CircularProgress />
                ) : (
                    <DataGridTable
                        rows={rows}
                        columns={columns}
                        getRowId={(row) => row.client_id}
                        disableRowSelectionOnClick
                        pageSize={10}
                        pageSizeOptions={[10, 20]}
                    />
                )}
            </Box>

            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ ...alert, open: false })}
            />
        </Box>
    );
};

export default TrialTenantList;