import { TableRow, TableCell, Box, Typography, Chip, Avatar } from "@mui/material";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import FlightIcon from "@mui/icons-material/Flight";
import HotelIcon from "@mui/icons-material/Hotel";
import ReceiptIcon from "@mui/icons-material/Receipt";

export default function EmployeeRow({ employee, fetchVouchers }: any) {

    const getExpenseIcon = (type: string) => {

        switch (type?.toLowerCase()) {

            case "food":
                return <RestaurantIcon fontSize="small" />;

            case "travel":
                return <FlightIcon fontSize="small" />;

            case "hotel":
                return <HotelIcon fontSize="small" />;

            default:
                return <ReceiptIcon fontSize="small" />;
        }
    };

    const totals = employee.vouchers.reduce(
        (acc: any, v: any) => {
            acc.claimed += Number(v.claimed_amount || 0);
            acc.approved += Number(v.approved_amount || 0);
            return acc;
        },
        { claimed: 0, approved: 0 }
    );

    type ExpenseSummary = Record<
        string,
        {
            claimed: number;
            approved: number;
            voucherIds: number[];
        }
    >;

    const expenseSummary: ExpenseSummary = employee.vouchers.reduce((acc: ExpenseSummary, v: any) => {

        const key = v.expense_type;

        if (!acc[key]) {
            acc[key] = {
                claimed: 0,
                approved: 0,
                voucherIds: []
            };
        }

        acc[key].claimed += Number(v.claimed_amount || 0);
        acc[key].approved += Number(v.approved_amount || 0);
        acc[key].voucherIds.push(v.voucher_id);

        return acc;

    }, {} as ExpenseSummary);

    return (

        <TableRow hover>

            <TableCell sx={{ width: "20%" }}>

                <Box display="flex" alignItems="center" gap={1.5}>

                    <Avatar
                        sx={{
                            width: 34,
                            height: 34,
                            bgcolor: "primary.light",
                            color: "primary.dark",
                            fontWeight: 600
                        }}
                    >
                        {employee.employee_name[0]}
                    </Avatar>

                    <Typography fontWeight={600}>
                        {employee.employee_name}
                    </Typography>

                </Box>

            </TableCell>

            <TableCell sx={{ width: "15%" }}>
                <Typography fontSize={13} color="text.secondary">
                    Grade {employee.grade_name} - {employee.designation_name}
                </Typography>
            </TableCell>

            <TableCell sx={{ width: "10%" }}>
                <Chip label={`₹${totals.claimed}`} size="small" />
            </TableCell>

            <TableCell sx={{ width: "10%" }}>
                <Chip label={`₹${totals.approved}`} size="small" color="primary" />
            </TableCell>

            <TableCell sx={{ width: "35%" }}>

                <Box display="flex" gap={1} flexWrap="wrap">

                    {Object.entries(expenseSummary).map(([type, data]: any) => (

                        <Chip
                            key={type}
                            icon={getExpenseIcon(type)}
                            label={`${type} ₹${data.claimed}`}
                            clickable
                            size="small"
                            variant="outlined"
                            onClick={() => fetchVouchers(data.voucherIds)}
                        />

                    ))}

                </Box>

            </TableCell>

        </TableRow>
    );
}