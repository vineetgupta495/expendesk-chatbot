import React from "react";
import {
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  IconButton,
} from "@mui/material";
import { Visibility } from "@mui/icons-material";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";


interface VoucherTableProps {
  vouchers: any[];
  formDataList: any[];
  handleClaimedAmountChange: (index: number, value: string) => void;
  handleViewVoucher: (index: number) => void;
}

const EditVoucherTable: React.FC<VoucherTableProps> = ({
  vouchers,
  formDataList,
  handleClaimedAmountChange,
  handleViewVoucher,
}) => {
  const {t} =useTranslation();
  return (
    <TableContainer component={Paper} sx={{ mb: 1, maxHeight: 400 }}>
      <Table
        stickyHeader
        sx={{
          "& .MuiTableCell-root": {
            py: 0.5,
            px: 1,
            fontSize: "0.75rem",
          },
          "& .MuiTableHead-root .MuiTableCell-root": {
            fontWeight: "bold",
            backgroundColor: "primary.light",
          },
        }}
      >
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold" }}>{t("selfValidation.EditVouchersDialog.SNo")}</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>{t("selfValidation.EditVouchersDialog.InvoiceType")}</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>{t("selfValidation.EditVouchersDialog.InvoiceDate")}</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>{t("selfValidation.EditVouchersDialog.TotalAmount")}</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>{t("selfValidation.EditVouchersDialog.ClaimedAmount")}</TableCell>
            <TableCell sx={{ fontWeight: "bold", textAlign: "center" }}>
              {t("selfValidation.EditVouchersDialog.View")}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {vouchers.map((voucherData, index) => (
            <TableRow key={index} hover sx={{ height: "32px" }}>
              <TableCell sx={{ py: 0.5, fontSize: "0.75rem" }}>{index + 1}</TableCell>
              <TableCell sx={{ py: 0.5, fontSize: "0.75rem" }}>
                {formDataList[index]?.invoice_type || "-"}
              </TableCell>
              <TableCell sx={{ py: 0.5, fontSize: "0.75rem" }}>
                {formDataList[index]?.invoice_date
                  ? format(new Date(formDataList[index].invoice_date), "dd/MM/yyyy")
                  : "-"}
              </TableCell>
              <TableCell sx={{ py: 0.5, fontSize: "0.75rem" }}>
                {formDataList[index]?.total_amount || "-"}
              </TableCell>
              <TableCell sx={{ py: 0.5 }}>
                <TextField
                  size="small"
                  type="number"
                  value={formDataList[index]?.claimed_amount || ""}
                  onChange={(e) => handleClaimedAmountChange(index, e.target.value)}
                  placeholder="Enter amount"
                  error={!formDataList[index]?.claimed_amount}
                  helperText={
                    !formDataList[index]?.claimed_amount ? "This field is required" : ""
                  }
                  FormHelperTextProps={{
                    sx: { fontSize: "0.6rem", whiteSpace: "nowrap"},
                  }}
                  inputProps={{
                    min: 0,
                    step: "0.01",
                    style: { fontSize: "0.75rem", padding: "2px 6px" },
                  }}
                  sx={{ width: "100px" }}
                />
              </TableCell>
              <TableCell sx={{ textAlign: "center", py: 0.5 }}>
                <IconButton
                  onClick={() => handleViewVoucher(index)}
                  size="small"
                  color="primary"
                >
                  <Visibility fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

      </Table>
    </TableContainer>
  );
};

export default EditVoucherTable;
