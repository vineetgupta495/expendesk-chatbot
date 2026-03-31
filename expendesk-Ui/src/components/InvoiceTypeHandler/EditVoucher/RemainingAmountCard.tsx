import React from "react";
import { Box, Typography, Chip } from "@mui/material";
import { CheckCircle, ErrorOutline as AlertCircle, } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

interface Expense {
    eligible_amount: any;
    category?: string;
    total_amount?: number;
    eligible?: any
}

interface RemainingAmountCardProps {
    remainingAmount: number;
    isNegativeBalance: boolean;
    expense?: Expense;
    expenseAmount?: number
    setExpenseAmount?: any
}

const RemainingAmountCard: React.FC<RemainingAmountCardProps> = ({
    remainingAmount,
    isNegativeBalance,
    expense,
}) => {
    const { t } = useTranslation()
    return (
        <Box
            sx={{
                mb: 1,
                px: 2,
                py: 0.8,
                backgroundColor: "secondary.light",
                borderRadius: 1,
                display: "flex",
                alignItems: "center",
                gap: 2.5,
                flexWrap: "wrap",
                minHeight: "auto",
            }}
        >
            <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                {t("selfValidation.EditVouchersDialog.Category")}: {expense?.category}
            </Typography>

            <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                {t("selfValidation.EditVouchersDialog.RemainingAmount")}: {Math.abs(remainingAmount).toFixed(2)}
            </Typography>

            <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                {t("selfValidation.EditVouchersDialog.EligibleAmount")}: {expense?.eligible_amount.toFixed(2)}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                    {t("selfValidation.EditVouchersDialog.Status")}:
                </Typography>
                <Chip
                    size="small"
                    icon={
                        expense?.eligible ? (
                            <CheckCircle sx={{ fontSize: 14 }} />
                        ) : (
                            <AlertCircle sx={{ fontSize: 14 }} />
                        )
                    }
                    label={expense?.eligible ? t("selfValidation.EditVouchersDialog.WithinLimit") :  t("selfValidation.EditVouchersDialog.OverLimit")}
                    color={expense?.eligible ? "success" : "error"}
                    variant="filled"
                    sx={{
                        fontSize: "0.75rem",
                        height: 20,
                        "& .MuiChip-label": { px: 1 },
                        "& .MuiChip-icon": { ml: 0.5 }
                    }}
                />
            </Box>

            {isNegativeBalance && (
                <Chip
                    size="small"
                    label={`Exceeded by ${Math.abs(remainingAmount).toFixed(2)}`}
                    color="error"
                    variant="outlined"
                    sx={{
                        fontSize: "0.75rem",
                        height: 20,
                        "& .MuiChip-label": { px: 1 }
                    }}
                />
            )}
        </Box>
    );
};

export default RemainingAmountCard;
