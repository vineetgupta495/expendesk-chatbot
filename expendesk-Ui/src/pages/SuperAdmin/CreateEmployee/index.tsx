import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Paper,
    Grid,
    CircularProgress,
    Stack,
    Button,
    TextField,
    InputAdornment,
    IconButton
} from "@mui/material";
import { useTheme } from '@mui/material/styles';
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useTranslation } from "react-i18next";
import { CreateAdminEmployee } from "../../../intefaces/CreateAdminEmployee";
import { PostCreateEmployeeRequest } from "../../../server/api/postCreateEmployeeRequest";
import CustomDropdown from "../../../components/InputFields/SelectDropDownField";
import { formatDate } from "../../../components/formatDate";
import CustomDialog from "../../../components/Dialog/CustomDialog";
import { PostAdminCreateEmployeeRequest } from "../../../server/api/postAdminEmployeeCreateRequest";
import CustomAlert from "../../../components/Alert/CustomAlert";

const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
    <Grid item xs={12} sm={6} md={3}>
        <Typography variant="subtitle2" fontWeight="bold">{label}:</Typography>
        <Typography variant="body2">{value || "-"}</Typography>
    </Grid>
);

export default function ClientDetails() {
    const [clients, setClients] = useState<CreateAdminEmployee[]>([]);
    const [selectedClientCode, setSelectedClientCode] = useState<string>("");
    const [selectedClient, setSelectedClient] = useState<CreateAdminEmployee | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const theme = useTheme();
    const [showPassword, setShowPassword] = useState(false);
    const { t } = useTranslation();

    const [openModal, setOpenModal] = useState<boolean>(false);
    const [employeeCode, setEmployeeCode] = useState<string>("");
    const [loginPassword, setLoginPassword] = useState<string>("");
    const [alert, setAlert] = useState({
        open: false,
        type: "success" as "success" | "error",
        message: "",
    });

    const fetchAdminCreatedData = async () => {
        setLoading(true);
        try {
            const response = await PostCreateEmployeeRequest({ role: "ADMIN", admin_user_created: "N" });
            setClients(response.data);
        } catch (error) {
            console.error("Error fetching clients:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminCreatedData();
    }, []);

    const handleClientCodeChange = (clientCode: string) => {
        setSelectedClientCode(clientCode);
        const client = clients.find((c) => c.client_code === clientCode) || null;
        console.log("Selected client:", client);
        setSelectedClient(client);
    };

    const handleOpenModal = () => {
        setEmployeeCode("");
        setLoginPassword("");
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
    };

    const handleSave = async () => {
        if (!selectedClient) return;

        const payload = {
            client_id: selectedClient.client_id,
            employee_code: employeeCode,
            login_password: loginPassword,
        };

        console.log("Payload to send:", payload);
        const response = await PostAdminCreateEmployeeRequest(payload);
        console.log("Response from server:", response);
        if (response.error == false) {
            setAlert({
                open: true,
                type: "success",
                message: response?.data || "Admin Record created Successfully!",
            });
            fetchAdminCreatedData();
            setSelectedClient(null);
        } else {
            setAlert({
                open: true,
                type: "error",
                message: response?.data || "",
            });
        }

        setOpenModal(false);
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ p: 2, bgcolor: "#fafafa" }}>
            <Stack spacing={1} mb={2}>
                <Typography variant="h6" fontWeight="bold">
                    {t("adminEmployee.createAdminEmployee")}
                </Typography>
                <Typography variant="body2">{t("adminEmployee.selectCompanyCode")}</Typography>
            </Stack>

            <Box mb={3} width="280px">
                <CustomDropdown
                    label={t("adminEmployee.selectCompanyCodeLabel")}
                    name="schema"
                    value={selectedClientCode}
                    onChange={(e) => handleClientCodeChange(e.target.value)}
                    // options={clients.map((c) => ({ label: c.schema_name, value: c.schema_name }))}
                    options={clients.map((c) => ({ label: c.client_code, value: c.client_code }))}
                    inputPadding="8px"
                />
            </Box>

            {selectedClient && (
                <>
                    <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
                        <Grid container spacing={1}>
                            <DetailItem label={t("adminEmployee.companyCode")} value={selectedClient.client_code} />
                            <DetailItem label={t("adminEmployee.companyName")} value={selectedClient.client_name} />
                            <DetailItem label={t("adminEmployee.companyEmail")} value={selectedClient.email_id} />
                            <DetailItem
                                label={t("adminEmployee.address")}
                                value={`${selectedClient.address_line1} ${selectedClient.address_line2}`}
                            />
                            <DetailItem label={t("adminEmployee.contactPerson")} value={selectedClient.contact_person_name} />
                            <DetailItem label={t("adminEmployee.contactPersonEmail")} value={selectedClient.contact_person_email_id} />
                            <DetailItem
                                label={t("adminEmployee.registrationStatus")}
                                value={selectedClient.registration_status === "A" ? "Approved" : selectedClient.registration_status}
                            />
                            <DetailItem label={t("adminEmployee.city")} value={selectedClient.city_name} />
                            <DetailItem label={t("adminEmployee.state")} value={selectedClient.state_name} />
                            <DetailItem label={t("adminEmployee.country")} value={selectedClient.country_name} />
                            <DetailItem label={t("adminEmployee.requestMadeOn")} value={formatDate(selectedClient.created_on)} />
                            <DetailItem label={t("adminEmployee.requestApprovedOn")} value={formatDate(selectedClient.updated_on)} />
                        </Grid>
                    </Paper>

                    <Box display="flex" justifyContent="flex-end" mb={2}>
                        <Button variant="contained" color="primary" onClick={handleOpenModal}>
                            {t("adminEmployee.createEmployee")}
                        </Button>
                    </Box>

                </>
            )}

            {/* Modal */}
            <CustomDialog
                open={openModal}
                onClose={handleCloseModal}
                title={t("createEmployeeDialog.title")}
                titleBarColor={theme.palette.primary.main}
                content={
                    <Stack spacing={2} mt={1}>
                        <TextField
                            label={t("createEmployeeDialog.employeeCode")}
                            value={employeeCode}
                            onChange={(e) => setEmployeeCode(e.target.value)}
                            fullWidth
                        />

                        <TextField
                            label={t("createEmployeeDialog.loginPassword")}
                            type={showPassword ? "text" : "password"}
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            fullWidth
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Stack>
                }
                actions={
                    <>
                        <Button onClick={handleCloseModal}>{t("createEmployeeDialog.cancel")}</Button>
                        <Button onClick={handleSave} variant="contained" color="primary">
                            {t("createEmployeeDialog.save")}
                        </Button>
                    </>
                }
                fullWidth
                maxWidth="xs"
            />
            <CustomAlert
                open={alert.open}
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert({ ...alert, open: false })}
            />
        </Box>
    );
}
