import { useState, useEffect } from 'react';
import {
    IconButton,
    Badge,
    Drawer,
    Box,
    Typography,
    Divider,
    List,
    ListItem,
    ListItemText,
    Tooltip,
    Alert,
    Snackbar,
    Button
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import InfoIcon from '@mui/icons-material/Info';
import DoneIcon from '@mui/icons-material/Done';
import ErrorIcon from '@mui/icons-material/Error';
import { GetNotification } from '../../../server/api/getNotification';
import { PostMarkNotificationAsRead } from '../../../server/api/postMarkNotificationAsRead';
import { PostMarkAllNotificationAsRead } from '../../../server/api/postMarkAllNotificationAsRead';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

dayjs.extend(relativeTime);

const ROLE = {
    APPROVER: 3,
    USER: 1,
};

export default function Headernotification() {
    const {t} =useTranslation()
    const [open, setOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<number>(
        Number(localStorage.getItem("selectedRole") || 0)
    );
    const [employeeId, setEmployeeId] = useState<number>(
        Number(localStorage.getItem("employeeId") || 0)
    );
    const [notifications, setNotifications] = useState<any[]>([]);
    const [alert, setAlert] = useState<{ open: boolean, message: string, severity: 'success' | 'error' | 'info' | 'warning' }>({ open: false, message: '', severity: 'info' });
    const [confirmAll, setConfirmAll] = useState(false);

    const toggleDrawer = (isOpen: boolean) => () => {
        setOpen(isOpen);
        if (!isOpen) {
            handleCancelAll();
        }
    };

    useEffect(() => {
        const handleStorageChange = () => {
            const role = Number(localStorage.getItem("selectedRole") || 0);
            const empId = Number(localStorage.getItem("employeeId") || 0);
            setSelectedRole(role);
            setEmployeeId(empId);
        };
        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const response = await GetNotification(selectedRole, employeeId);
                if (response?.data) {
                    setNotifications(response.data);
                } else {
                    setNotifications([]);
                }
            } catch (error) {
                setNotifications([]);
            }
        };

        if (
            (selectedRole === ROLE.APPROVER || selectedRole === ROLE.USER) &&
            employeeId > 0
        ) {
            fetchNotifications();
        } else {
            setNotifications([]);
        }
    }, [selectedRole, employeeId]);

    const unreadCount = notifications.length;

    const markAsRead = async (id: number) => {
        try {
            const payload = { id };
            await PostMarkNotificationAsRead(payload);

            setNotifications(prev =>
                prev.map(n =>
                    n.notification_message_id === id ? { ...n, dismissing: true } : n
                )
            );

            setTimeout(() => {
                setNotifications(prev => prev.filter(n => n.notification_message_id !== id));
            }, 300);
        } catch (err) {
            setAlert({ open: true, message: "Failed to mark as read.", severity: "error" });
        }
    };

    const markAllAsRead = async (employeeId: number, roleId: number) => {
        try {
            const payload = { employeeId, roleId };
            await PostMarkAllNotificationAsRead(payload);

            setNotifications(prev =>
                prev.map(n => ({ ...n, dismissing: true }))
            );

            setTimeout(() => {
                setNotifications([]);
                setAlert({
                    open: true,
                    message: "All notifications have been marked as read.",
                    severity: "success"
                });
            }, 300);
        } catch (err) {
            setAlert({
                open: true,
                message: "Failed to mark all as read.",
                severity: "error"
            });
        }
    };

    const handleConfirmAll = () => {
        markAllAsRead(employeeId, selectedRole);
        setConfirmAll(false);
    };

    const handleCancelAll = () => {
        setConfirmAll(false);
    };

    const handleAlertClose = () => {
        setAlert({ ...alert, open: false });
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'SUCCESS':
                return <DoneIcon color="success" fontSize="small" />;
            case 'ERROR':
                return <ErrorIcon color="error" fontSize="small" />;
            default:
                return <InfoIcon color="primary" fontSize="small" />;
        }
    };

    return (
        <>
            <IconButton color="inherit" onClick={toggleDrawer(true)}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Drawer
                anchor="right"
                open={open}
                onClose={toggleDrawer(false)}
                PaperProps={{
                    sx: { width: 360, borderRadius: '8px 0 0 8px', boxShadow: 4 }
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 2,
                        backgroundColor: 'rgb(237, 231, 246)',
                        borderBottom: '1px solid #ddd'
                    }}
                >
                    <Typography variant="h6">{t("Notifications.Notifications")}</Typography>
                    {unreadCount > 0 && (
                        <Tooltip title={t("Notifications.Markall")}>
                            {/* <IconButton size="small" onClick={confirmMarkAll}> */}
                            <IconButton size="small" onClick={handleConfirmAll}>
                                <DoneAllIcon fontSize="small" color="primary" />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>

                {/* Inline Alert for confirmation */}
                {confirmAll && (
                    <Alert
                        severity="warning"
                        sx={{ mx: 2, my: 1 }}
                        action={
                            <>
                                <Button color="inherit" size="small" onClick={handleConfirmAll}>
                                    {t("invoiceTypehandler.categories.Yes")}
                                </Button>
                                <Button color="inherit" size="small" onClick={handleCancelAll}>
                                     {t("invoiceTypehandler.categories.No")}
                                </Button>
                            </>
                        }
                    >
                        {t("Notifications.markAllmsg")}
                    </Alert>
                )}

                {/* Inline Alert for feedback */}
                <Snackbar
                    open={alert.open}
                    autoHideDuration={3000}
                    onClose={handleAlertClose}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Alert onClose={handleAlertClose} severity={alert.severity} sx={{ width: '100%' }}>
                        {alert.message}
                    </Alert>
                </Snackbar>

                <List sx={{ maxHeight: '80vh', overflowY: 'auto', p: 1 }} disablePadding>
                    {notifications.length === 0 && (
                        <Box textAlign="center" p={3}>
                            <Typography variant="body2" color="text.secondary">
                                🎉 {t("Notifications.nomsg")}
                            </Typography>
                        </Box>
                    )}

                    <AnimatePresence>
                        {notifications.map((note, index) => (
                            <motion.div
                                key={note.notification_message_id}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: 50 }}
                                transition={{ duration: 0.3 }}
                            >
                                <ListItem
                                    sx={{
                                        bgcolor: 'background.paper',
                                        borderRadius: 2,
                                        mb: 1,
                                        boxShadow: 1,
                                        '&:hover': { boxShadow: 3, bgcolor: '#fafafa' }
                                    }}
                                    secondaryAction={
                                        <Tooltip title="Mark as read">
                                            <IconButton
                                                edge="end"
                                                size="small"
                                                onClick={() => markAsRead(note.notification_message_id)}
                                            >
                                                <MarkEmailReadIcon fontSize="small" color="success" />
                                            </IconButton>
                                        </Tooltip>
                                    }
                                >
                                    {getIcon(note.type)}
                                    <ListItemText
                                        sx={{ ml: 1 }}
                                        primary={
                                            <Typography variant="body2" fontWeight={600}>
                                                {note.message}
                                            </Typography>
                                        }
                                        secondary={
                                            <Typography variant="caption" color="text.secondary">
                                                {note.created_on}
                                            </Typography>
                                        }
                                    />
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </List>
            </Drawer>
        </>
    );
}
