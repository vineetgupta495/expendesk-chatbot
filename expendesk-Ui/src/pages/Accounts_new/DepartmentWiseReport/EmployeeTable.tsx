import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from "@mui/material";
import EmployeeRow from "./EmployeeRow";

export default function EmployeeTable({ employees, fetchVouchers }: any) {

    if (employees.length === 0) {
        return <div>No expenses found</div>;
    }

    return (

        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>

            <Table size="small">

                <TableHead>
                    <TableRow sx={{ bgcolor: "#f9fafb" }}>
                        <TableCell>Employee</TableCell>
                        <TableCell>Grade - Designation</TableCell>
                        <TableCell>Claimed</TableCell>
                        <TableCell>Approved</TableCell>
                        <TableCell>Expenses</TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>

                    {employees.map((employee: any) => (

                        <EmployeeRow
                            key={employee.employee_id}
                            employee={employee}
                            fetchVouchers={fetchVouchers}
                        />

                    ))}

                </TableBody>

            </Table>

        </TableContainer>

    );
}