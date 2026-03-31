import React from "react";
import {
    Dialog,
    DialogContent,
    Box,
    Typography,
    Button,
    Divider,
    IconButton,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CloseIcon from "@mui/icons-material/Close";
import LoginIcon from "@mui/icons-material/Login";
import { useNavigate } from "react-router-dom";

interface TrialSuccessModalProps {
    open: boolean;
    onClose: () => void;
    companyEmail?: string;
}

const TrialSuccessModal: React.FC<TrialSuccessModalProps> = ({
    open,
    onClose,
    companyEmail,
}) => {
    console.log("trialmodalopen", open);
    const navigate = useNavigate();

    const handleGoToLogin = () => {
        onClose();
        navigate("/");
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                },
            }}
        >
            {/* Gradient Header */}
            <Box
                sx={{
                    background: "linear-gradient(90deg, #8C7ACE, #58BBC2)",
                    py: 3,
                    px: 4,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    position: "relative",
                }}
            >
                <IconButton
                    onClick={onClose}
                    sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        color: "white",
                        opacity: 0.85,
                        "&:hover": { opacity: 1 },
                    }}
                >
                    <CloseIcon />
                </IconButton>

                <CheckCircleOutlineIcon
                    sx={{ fontSize: 56, color: "white", mb: 1 }}
                />
                <Typography
                    variant="h6"
                    sx={{ color: "white", fontWeight: "bold", textAlign: "center" }}
                >
                    Trial Request Submitted!
                </Typography>
                <Typography
                    variant="body2"
                    sx={{ color: "rgba(255,255,255,0.85)", mt: 0.5, textAlign: "center" }}
                >
                    Your request has been received successfully.
                </Typography>
            </Box>

            <DialogContent sx={{ px: 4, py: 3 }}>
                {/* What happens next */}
                <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: "bold", color: "secondary.main", mb: 2 }}
                >
                    What to Expect
                </Typography>

                {/* Info rows */}
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {/* Login access */}
                    <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                        <Box
                            sx={{
                                minWidth: 36,
                                height: 36,
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #8C7ACE22, #58BBC222)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <LoginIcon sx={{ fontSize: 18, color: "#8C7ACE" }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                                Login Credentials
                            </Typography>
                            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.3 }}>
                                Once your request is approved, login credentials will be sent to{" "}
                                <strong>{companyEmail || "your registered email"}</strong>. You can
                                use them to access the application during your trial period.
                            </Typography>
                        </Box>
                    </Box>

                    <Divider />

                    {/* Trial period */}
                    <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                        <Box
                            sx={{
                                minWidth: 36,
                                height: 36,
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #8C7ACE22, #58BBC222)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <AccessTimeIcon sx={{ fontSize: 18, color: "#58BBC2" }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                                Trial Period Access
                            </Typography>
                            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.3 }}>
                                You will have full access to the platform for the duration of your
                                trial period. Make sure to explore all features within this window.
                            </Typography>
                        </Box>
                    </Box>

                    <Divider />

                    {/* Post-trial */}
                    <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                        <Box
                            sx={{
                                minWidth: 36,
                                height: 36,
                                borderRadius: "50%",
                                background: "linear-gradient(135deg, #8C7ACE22, #58BBC222)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <LockOutlinedIcon sx={{ fontSize: 18, color: "#8C7ACE" }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                                After Trial Ends
                            </Typography>
                            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.3 }}>
                                Once the trial period expires, login access will be automatically
                                disabled. To continue using the platform, please contact our team to
                                upgrade to a full subscription.
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* Note box */}
                <Box
                    sx={{
                        mt: 3,
                        p: 2,
                        borderRadius: 2,
                        background: "linear-gradient(135deg, #8C7ACE11, #58BBC211)",
                        border: "1px solid #8C7ACE33",
                    }}
                >
                    <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center" }}>
                        📩 A confirmation email will be sent to{" "}
                        <strong>{companyEmail || "your registered email"}</strong> with further
                        details. Please check your inbox.
                    </Typography>
                </Box>

                {/* Actions */}
                <Box
                    sx={{
                        mt: 3,
                        display: "flex",
                        justifyContent: "center",
                        gap: 2,
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={onClose}
                        sx={{
                            px: 4,
                            fontWeight: "bold",
                            borderRadius: 2,
                            borderColor: "#8C7ACE",
                            color: "#8C7ACE",
                            "&:hover": {
                                borderColor: "#7a68c9",
                                color: "#7a68c9",
                            },
                        }}
                    >
                        Close
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleGoToLogin}
                        sx={{
                            px: 4,
                            fontWeight: "bold",
                            borderRadius: 2,
                            background: "linear-gradient(90deg, #8C7ACE, #58BBC2)",
                            "&:hover": {
                                background: "linear-gradient(90deg, #7a68c9, #4ca8b2)",
                            },
                        }}
                    >
                        Go to Login
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default TrialSuccessModal;