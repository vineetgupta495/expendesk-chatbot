import React from "react";
import { Box, Stack, Tooltip, Typography } from "@mui/material";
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
}

const StatusCardContent = ({
  isTrip,
  status,
  onTripClick,
  children,
  color,
  onVoucherClick,
}: Props) => {
  const { t } = useTranslation();
  const selectedRole = Number(localStorage.getItem("selectedRole"));
  const hideVoucher = selectedRole === 3;

  const handleTripClick = () => {
    if (status.trip && status.trip > 0) {
      onTripClick();
    }
  };

  const handleVoucherClick = () => {
    if (status.voucher > 0 && onVoucherClick) {
      onVoucherClick();
    }
  };

  return (
    <Stack spacing={1}>
      <Box display="flex" justifyContent="space-between">
        <Box>
          <Typography variant="caption" fontWeight={600}>
            {isTrip ? (
              <>
                <Tooltip
                  title={status.trip === 0 ? t("EmptyDataField.NoRecordFound") : ""}
                  disableHoverListener={status.trip !== 0}
                  arrow
                >
                  <Box
                    component="span"
                    sx={{
                      color: status.trip && status.trip > 0 ? "primary.main" : "text.disabled",
                      textDecoration: status.trip && status.trip > 0 ? "underline" : "none",
                      cursor: status.trip && status.trip > 0 ? "pointer" : "default",
                    }}
                    onClick={handleTripClick}
                  >
                    {status.trip} {t("common.trips")}
                  </Box>
                </Tooltip>
                <br />
                {!hideVoucher && (
                  <>
                    <br />
                    {status.voucher} {t("common.Vouchers")}
                  </>
                )}
              </>
            ) : (
              <>
                <Tooltip
                  title={status.voucher === 0 ? t("EmptyDataField.NoRecordFound") : ""}
                  disableHoverListener={status.voucher !== 0}
                  arrow
                >
                  <Box
                    component="span"
                    sx={{
                      color: status.voucher > 0 ? "primary.main" : "text.disabled",
                      textDecoration: status.voucher > 0 ? "underline" : "none",
                      cursor: status.voucher > 0 ? "pointer" : "default",
                    }}
                    onClick={handleVoucherClick}
                  >
                    {status.voucher}
                    <br />
                    {t("common.Vouchers")}
                  </Box>
                </Tooltip>
              </>
            )}
          </Typography>
          {children}
        </Box>
        <Box textAlign="right">
          <Typography variant="body2" sx={{ color }}>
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