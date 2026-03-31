import { Box, Typography, Chip } from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import GroupsIcon from "@mui/icons-material/Groups";
import ReceiptIcon from "@mui/icons-material/Receipt";

export default function DepartmentHeader({ department }: any) {

    const employeeTotals = (vouchers: any[]) => {

        let claimed = 0;
        let approved = 0;

        vouchers.forEach(v => {
            claimed += Number(v.claimed_amount || 0);
            approved += Number(v.approved_amount || 0);
        });

        return { claimed, approved };
    };

    const departmentTotals = (employees: any[]) => {

        let claimed = 0;
        let approved = 0;

        employees.forEach(emp => {

            const totals = employeeTotals(emp.vouchers);

            claimed += totals.claimed;
            approved += totals.approved;

        });

        return { claimed, approved };

    };

    const deptTotals = departmentTotals(department.employees);

    const totalVouchers = department.employees.reduce(
        (sum: number, emp: any) => sum + emp.vouchers.length,
        0
    );

    return (
        <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">

            <Box display="flex" alignItems="center" gap={1}>

                <BusinessIcon sx={{ fontSize: 18, color: "primary.main" }} />

                <Typography fontWeight={600} fontSize={16}>
                    {department.department_name}
                </Typography>

                <Typography fontSize={14} color="text.secondary">
                    {department.department_code}
                </Typography>

                <Box display="flex" alignItems="center" gap={0.5} ml={1}>
                    <GroupsIcon sx={{ fontSize: 14 }} />
                    <Typography fontSize={14} color="text.secondary">
                        {department.employees.length} employees
                    </Typography>
                </Box>

                <Box display="flex" alignItems="center" gap={0.5}>
                    <ReceiptIcon sx={{ fontSize: 14 }} />
                    <Typography fontSize={14} color="text.secondary">
                        {totalVouchers} vouchers
                    </Typography>
                </Box>

            </Box>

            <Box display="flex" gap={1}>
                <Chip label={`Claimed ₹${deptTotals.claimed}`} size="small" />
                <Chip label={`Approved ₹${deptTotals.approved}`} size="small" color="primary" />
            </Box>

        </Box>
    );
}