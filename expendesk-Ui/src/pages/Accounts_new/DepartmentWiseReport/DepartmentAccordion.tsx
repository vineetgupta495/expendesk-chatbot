import {
    Accordion,
    AccordionSummary,
    AccordionDetails
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DepartmentHeader from "./DepartmentHeader";
import EmployeeTable from "./EmployeeTable";

export default function DepartmentAccordion({ department, fetchVouchers }: any) {

    return (

        <Accordion
            sx={{
                mb: 2,
                borderRadius: 2,
                background: "#f8fafc",
                border: "1px solid #e5e7eb",
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                "&:before": { display: "none" }
            }}
        >

            <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                    minHeight: 36,
                    px: 1,
                    py: 0,
                    "& .MuiAccordionSummary-content": { margin: 0 },
                    "&.Mui-expanded": { minHeight: 36 },
                    "& .MuiAccordionSummary-content.Mui-expanded": { margin: 0 }
                }}
            >

                <DepartmentHeader department={department} />

            </AccordionSummary>

            <AccordionDetails>

                <EmployeeTable
                    employees={department.employees}
                    fetchVouchers={fetchVouchers}
                />

            </AccordionDetails>

        </Accordion>
    );
}