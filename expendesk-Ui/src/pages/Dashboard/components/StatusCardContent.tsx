import React from "react";
import { Box, Typography, Stack, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  isTrip: boolean;
  status: {
    trip?: number;
    voucher: number;
    amount: number;
    expense_status?: string;
  };
  onTripClick: () => void;
  onVoucherClick?: () => void;
  children?: React.ReactNode;
  color: string;
  onClickVoucher?: () => void;
}

const StatusCardContent = ({
  isTrip,
  status,
  onTripClick,
  children,
  color,
  onVoucherClick,
  onClickVoucher,
}: Props) => {
  console.log("the status",status)
  const {t} =useTranslation()
  return (
    <Stack spacing={1}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          {isTrip && (
             <Tooltip
              title={status.trip === 0 ? t("EmptyDataField.NoRecordFound") : ""}
              disableHoverListener={status.trip !== 0}
              arrow
            ><span>
            <Typography
              variant="body2"
              sx={{
                color: "primary.main",
                textDecoration: status.expense_status === "Q" ? "none" : "underline",
                cursor: status.expense_status === "Q" ? "default" : "pointer",
                mb: 0.5,
              }}
              onClick={status.expense_status === "Q" ? undefined : onTripClick}
            >
              {status.trip} {t("common.trips")}
            </Typography>
            </span></Tooltip>
          )}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "primary.main",
              cursor: isTrip && status.expense_status === "Q" ? "pointer" : "default",
              textDecoration: isTrip && status.expense_status === "Q" ? "underline" : "none",
            }}
            onClick={
              status.expense_status === "Q"
                ? onClickVoucher
                : !isTrip
                ? onVoucherClick
                : undefined
            }
          >
            <Typography variant="body2" fontWeight={600}>
              {status.voucher}
            </Typography>
            <Typography variant="body2">{t("common.Vouchers")}</Typography>
          </Box>

          {children}
        </Box>

        
        <Box textAlign="right">
          <Typography
            variant="subtitle2"
            fontWeight={600}
            color={color}
            sx={{ mt: 0.3 }}
          >                      
            {status.amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
};

export default StatusCardContent;
