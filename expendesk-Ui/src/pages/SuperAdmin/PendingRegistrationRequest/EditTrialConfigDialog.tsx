import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Paper,
    Grid,
    IconButton,
    Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import CustomDialog from "../../../components/Dialog/CustomDialog";

interface EditTrialConfigDialogProps {
    open: boolean;
    onClose: () => void;
    trialStartedOn?: string;
    maxWithBillInvoice: number | "";
    setMaxWithBillInvoice: React.Dispatch<React.SetStateAction<number | "">>;
    maxWithoutBillInvoice: number | "";
    setMaxWithoutBillInvoice: React.Dispatch<React.SetStateAction<number | "">>;
    trialDays: number | "";
    setTrialDays: React.Dispatch<React.SetStateAction<number | "">>;
    noOfSeats: number | "";
    setNoOfSeats: React.Dispatch<React.SetStateAction<number | "">>;
    maxApprovalLevels: number | "";
    setMaxApprovalLevels: React.Dispatch<React.SetStateAction<number | "">>;
    extensionHistory?: any[];
    handleUpdateTrialConfig: () => void;
    isExtensionMode?: boolean;
    extMaxWithBillInvoice: number | "";
    setExtMaxWithBillInvoice: React.Dispatch<React.SetStateAction<number | "">>;

    extMaxWithoutBillInvoice: number | "";
    setExtMaxWithoutBillInvoice: React.Dispatch<React.SetStateAction<number | "">>;

    extTrialDays: number | "";
    setExtTrialDays: React.Dispatch<React.SetStateAction<number | "">>;

    extNoOfSeats: number | "";
    setExtNoOfSeats: React.Dispatch<React.SetStateAction<number | "">>;

    extMaxApprovalLevels: number | "";
    setExtMaxApprovalLevels: React.Dispatch<React.SetStateAction<number | "">>;
    onExtensionEdit?: (editedRow: any) => void;
    isUpdateEnabled?: boolean;

}


const EditTrialConfigDialog: React.FC<EditTrialConfigDialogProps> = ({
    open,
    onClose,
    trialStartedOn,
    maxWithBillInvoice,
    setMaxWithBillInvoice,
    maxWithoutBillInvoice,
    setMaxWithoutBillInvoice,
    trialDays,
    setTrialDays,
    noOfSeats,
    setNoOfSeats,
    maxApprovalLevels,
    setMaxApprovalLevels,
    extensionHistory = [],
    handleUpdateTrialConfig,
    isExtensionMode = false,
    extMaxWithBillInvoice,
    setExtMaxWithBillInvoice,
    extMaxWithoutBillInvoice,
    setExtMaxWithoutBillInvoice,
    extTrialDays,
    setExtTrialDays,
    extNoOfSeats,
    setExtNoOfSeats,
    extMaxApprovalLevels,
    setExtMaxApprovalLevels,
    onExtensionEdit,
    isUpdateEnabled
}) => {

    const [isEditingExtension, setIsEditingExtension] = useState(false);

    const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
    const [editedRow, setEditedRow] = useState<any>({});
    const [localHistory, setLocalHistory] = useState<any[]>([]);

    const handleClose = () => {
        setIsEditingExtension(false);
        setEditingRowIndex(null);
        setEditedRow({});
        setLocalHistory(extensionHistory); // reset
        onClose();
    };

    const handleLocalSave = () => {
        const updated = [...localHistory];

        updated[editingRowIndex!] = {
            ...updated[editingRowIndex!],
            ...editedRow
        };

        setLocalHistory(updated);

        // ✅ notify parent (IMPORTANT)
        onExtensionEdit?.(editedRow);

        setEditingRowIndex(null);
    };

    const handleCancelEdit = () => {
        setEditingRowIndex(null);
        setEditedRow({});
    };

    useEffect(() => {
        setLocalHistory(extensionHistory);
    }, [extensionHistory]);

    return (
        <CustomDialog
            open={open}
            onClose={handleClose}
            title={isExtensionMode ? "Extend Trial" : "Edit Trial Configuration"}
            maxWidth="xl"
            content={
                <Box display="flex" flexDirection="column" gap={3}>

                    {/* Trial Configuration */}
                    <Box>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Trial Configuration
                        </Typography>

                        <Grid container spacing={2}>
                            {[{
                                label: "Max With Bill",
                                value: maxWithBillInvoice,
                                setter: setMaxWithBillInvoice
                            },
                            {
                                label: "Max Without Bill",
                                value: maxWithoutBillInvoice,
                                setter: setMaxWithoutBillInvoice
                            },
                            {
                                label: "Trial Days",
                                value: trialDays,
                                setter: setTrialDays
                            },
                            {
                                label: "No Of Seats",
                                value: noOfSeats,
                                setter: setNoOfSeats
                            },
                            {
                                label: "Approval Levels",
                                value: maxApprovalLevels,
                                setter: setMaxApprovalLevels
                            }].map((field, i) => (
                                <Grid item xs={12} sm={6} md={2.4} key={i}>
                                    <TextField
                                        label={field.label}
                                        type="number"
                                        size="small"
                                        fullWidth
                                        value={field.value}
                                        disabled={isExtensionMode || extensionHistory.length > 0}
                                        onChange={(e) => field.setter(Number(e.target.value))}
                                        sx={{
                                            "& .MuiInputBase-root": {
                                                backgroundColor: "#fff"
                                            }
                                        }}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </Box>

                    {/* Trial Started Date */}
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                            Trial Started On
                        </Typography>

                        <Typography fontWeight={500}>
                            {trialStartedOn
                                ? new Date(trialStartedOn)
                                    .toLocaleDateString("en-GB")
                                    .replace(/\//g, "-")
                                : "-"}
                        </Typography>
                    </Box>

                    {/* Extension History */}
                    <Box>

                        <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                            Extension History
                        </Typography>

                        {extensionHistory.length > 0 ? (

                            <TableContainer
                                component={Paper}
                                sx={{ borderRadius: 2, border: "1px solid #eee" }}
                            >
                                <Table size="small">

                                    <TableHead sx={{ backgroundColor: "#fafafa" }}>
                                        <TableRow>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Max With Bill</TableCell>
                                            <TableCell>Max Without Bill</TableCell>
                                            <TableCell>Trial Days</TableCell>
                                            <TableCell>No Of Seats</TableCell>
                                            <TableCell>Approval Levels</TableCell>

                                            {!isExtensionMode && (
                                                <TableCell align="center">Actions</TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {localHistory.map((row, index) => (
                                            <TableRow key={index} hover>

                                                {/* Date */}
                                                <TableCell>{row.extension_date}</TableCell>

                                                {/* Max With Bill */}
                                                <TableCell>
                                                    {editingRowIndex === index ? (
                                                        <TextField
                                                            size="small"
                                                            value={editedRow.max_with_bill_invoice}
                                                            onChange={(e) =>
                                                                setEditedRow({
                                                                    ...editedRow,
                                                                    max_with_bill_invoice: e.target.value
                                                                })
                                                            }
                                                            sx={{ width: 80 }}
                                                        />
                                                    ) : (
                                                        row.max_with_bill_invoice
                                                    )}
                                                </TableCell>

                                                {/* Max Without Bill */}
                                                <TableCell>
                                                    {editingRowIndex === index ? (
                                                        <TextField
                                                            size="small"
                                                            value={editedRow.max_without_bill_invoice}
                                                            onChange={(e) =>
                                                                setEditedRow({
                                                                    ...editedRow,
                                                                    max_without_bill_invoice: e.target.value
                                                                })
                                                            }
                                                            sx={{ width: 80 }}
                                                        />
                                                    ) : (
                                                        row.max_without_bill_invoice
                                                    )}
                                                </TableCell>

                                                {/* Trial Days */}
                                                <TableCell>
                                                    {editingRowIndex === index ? (
                                                        <TextField
                                                            size="small"
                                                            value={editedRow.trial_days}
                                                            onChange={(e) =>
                                                                setEditedRow({
                                                                    ...editedRow,
                                                                    trial_days: e.target.value
                                                                })
                                                            }
                                                            sx={{ width: 80 }}
                                                        />
                                                    ) : (
                                                        row.trial_days
                                                    )}
                                                </TableCell>

                                                {/* No Of Seats */}
                                                <TableCell>
                                                    {editingRowIndex === index ? (
                                                        <TextField
                                                            size="small"
                                                            value={editedRow.no_of_seats}
                                                            onChange={(e) =>
                                                                setEditedRow({
                                                                    ...editedRow,
                                                                    no_of_seats: e.target.value
                                                                })
                                                            }
                                                            sx={{ width: 80 }}
                                                        />
                                                    ) : (
                                                        row.no_of_seats
                                                    )}
                                                </TableCell>

                                                {/* Approval Levels */}
                                                <TableCell>
                                                    {editingRowIndex === index ? (
                                                        <TextField
                                                            size="small"
                                                            value={editedRow.max_approval_levels}
                                                            onChange={(e) =>
                                                                setEditedRow({
                                                                    ...editedRow,
                                                                    max_approval_levels: e.target.value
                                                                })
                                                            }
                                                            sx={{ width: 80 }}
                                                        />
                                                    ) : (
                                                        row.max_approval_levels
                                                    )}
                                                </TableCell>

                                                {/* Actions */}
                                                {!isExtensionMode && (
                                                    <TableCell align="center">
                                                        {index === 0 && editingRowIndex !== index && (
                                                            <Tooltip title="Edit">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => {
                                                                        setEditingRowIndex(index);
                                                                        setEditedRow({ ...row });
                                                                    }}
                                                                >
                                                                    <EditIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}

                                                        {editingRowIndex === index && (
                                                            <Box display="flex" gap={1} justifyContent="center">
                                                                <IconButton
                                                                    size="small"
                                                                    color="success"
                                                                    onClick={handleLocalSave}
                                                                >
                                                                    <CheckIcon fontSize="small" />
                                                                </IconButton>

                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={handleCancelEdit}
                                                                >
                                                                    <CloseIcon fontSize="small" />
                                                                </IconButton>
                                                            </Box>
                                                        )}
                                                    </TableCell>
                                                )}

                                            </TableRow>
                                        ))}
                                    </TableBody>

                                </Table>
                            </TableContainer>

                        ) : (

                            // ✅ ONLY MESSAGE (NO TABLE)
                            <Box
                                sx={{
                                    p: 3,
                                    textAlign: "center",
                                    border: "1px dashed #ddd",
                                    borderRadius: 2,
                                    backgroundColor: "#fafafa"
                                }}
                            >
                                <Typography color="text.secondary">
                                    No Extension History Available
                                </Typography>
                            </Box>

                        )}

                    </Box>

                    {/* New Extension Configuration */}
                    {isExtensionMode && (

                        <Box>

                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                display="flex"
                                alignItems="center"
                                gap={1}
                                mb={2}
                            >
                                New Extension Configuration

                                <Box display="flex" alignItems="center" gap={1}>

                                    {!isEditingExtension ? (
                                        <Tooltip title="Edit New Extension Configuration" arrow>
                                            <IconButton
                                                size="small"
                                                onClick={() => setIsEditingExtension(true)}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    ) : (
                                        <Tooltip title="Cancel Editing" arrow>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => setIsEditingExtension(false)}
                                            >
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    )}

                                </Box>

                            </Typography>

                            <Grid container spacing={2}>

                                <Grid item xs={2.4}>
                                    <TextField
                                        label="Max With Bill"
                                        size="small"
                                        fullWidth
                                        disabled={!isEditingExtension}
                                        value={extMaxWithBillInvoice}
                                        onChange={(e) =>
                                            setExtMaxWithBillInvoice(Number(e.target.value))
                                        }
                                    />
                                </Grid>

                                <Grid item xs={2.4}>
                                    <TextField
                                        label="Max Without Bill"
                                        size="small"
                                        fullWidth
                                        disabled={!isEditingExtension}
                                        value={extMaxWithoutBillInvoice}
                                        onChange={(e) =>
                                            setExtMaxWithoutBillInvoice(Number(e.target.value))
                                        }
                                    />
                                </Grid>

                                <Grid item xs={2.4}>
                                    <TextField
                                        label="Trial Days"
                                        size="small"
                                        fullWidth
                                        disabled={!isEditingExtension}
                                        value={extTrialDays}
                                        onChange={(e) =>
                                            setExtTrialDays(Number(e.target.value))
                                        }
                                    />
                                </Grid>

                                <Grid item xs={2.4}>
                                    <TextField
                                        label="No Of Seats"
                                        size="small"
                                        fullWidth
                                        disabled={!isEditingExtension}
                                        value={extNoOfSeats}
                                        onChange={(e) =>
                                            setExtNoOfSeats(Number(e.target.value))
                                        }
                                    />
                                </Grid>

                                <Grid item xs={2.4}>
                                    <TextField
                                        label="Approval Levels"
                                        size="small"
                                        fullWidth
                                        disabled={!isEditingExtension}
                                        value={extMaxApprovalLevels}
                                        onChange={(e) =>
                                            setExtMaxApprovalLevels(Number(e.target.value))
                                        }
                                    />
                                </Grid>

                            </Grid>

                        </Box>

                    )}

                </Box>
            }

            actions={
                <>
                    <Button onClick={handleClose} color="inherit">
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleUpdateTrialConfig}
                        disabled={!isUpdateEnabled}
                        sx={{ px: 3 }}
                    >
                        {isExtensionMode ? "Save" : "Update"}
                    </Button>
                </>
            }
        />
    );
};

export default EditTrialConfigDialog;