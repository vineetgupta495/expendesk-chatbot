import React from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

interface HistoryRow {
  label: string;
  role: string;
  employee: string | number;
  backupEmployee: string | number;
  from?: string;
  to?: string;
}

interface EmployeeOption {
  employees: { employee_id: number | string; name: string }[];
}

interface HistoryAccordionProps {
  label: string;
  history: HistoryRow[];
  expanded: boolean;
  toggleAccordion: (label: string) => void;
  groupIndex: number;
  totalGroups: number;
  employeeOptions?: EmployeeOption[];
  headerStyle?: any;
  cellText?: any;
}

const HistoryAccordion: React.FC<HistoryAccordionProps> = ({
  label,
  history,
  expanded,
  toggleAccordion,
  groupIndex,
  totalGroups,
  employeeOptions,
  cellText = {},
}) => {
  console.log("employeeOptions", history);
  const getEmployeeName = (id: string | number) => {
    if (!id) return "-";
    return (
      employeeOptions
        ?.flatMap((opt: any) => opt.employees || [])
        ?.find((emp: any) => Number(emp.employee_id) === Number(id))?.name ||
      String(id)
    );
  };
  return (
    <Box sx={{ backgroundColor: "#d0e8f2", p: 1, borderRadius: "8px" }}>
      <Accordion
        expanded={expanded}
        onChange={() => toggleAccordion(label)}
        sx={{
          backgroundColor: "#e8f4f8",
          border: "1px solid #a8d8e1",
          borderTop: groupIndex === 0 ? "1px solid #a8d8e1" : "none",
          borderRadius:
            groupIndex === 0
              ? "6px 6px 0 0"
              : groupIndex === totalGroups - 1
                ? "0 0 6px 6px"
                : 0,
          boxShadow: "none",
          "&:before": {
            display: "none",
          },
          "&.Mui-expanded": {
            margin: 0,
          },
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon sx={{ fontSize: "0.9rem" }} />}
          sx={{
            backgroundColor: "#c8e6f5",
            borderBottom: expanded ? "1px solid #a8d8e1" : "none",
            px: 1.25,
            py: 0,
            minHeight: "32px !important",
            "&.Mui-expanded": {
              minHeight: "32px !important",
            },
            "& .MuiAccordionSummary-content": {
              my: 0,
              py: 0,
              margin: 0,
              alignItems: "center",
            },
            "&:hover": {
              backgroundColor: "#b8dff0",
            },
          }}
        >
          <Typography
            sx={{
              fontSize: "0.8rem",
              color: "#2c3e50",
              fontWeight: 500,
              letterSpacing: "0.3px",
            }}
          >
            Previous Assignment{history.length > 1 ? "s" : ""} ({history.length}
            )
          </Typography>
        </AccordionSummary>

        <AccordionDetails
          sx={{
            p: 0,
            backgroundColor: "#e8f4f8",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "0.8fr 1fr 1.5fr 0.9fr 0.9fr",
              gap: "0.5px",
              backgroundColor: "#c8e6f5",
              borderBottom: "1px solid #a8d8e1",
              py: 0.5,
              px: 1.25,
            }}
          >
            <Typography
              sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#2c3e50" }}
            >
              Employee
            </Typography>
            <Typography
              sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#2c3e50" }}
            >
              Escalation Employee
            </Typography>
            <Typography
              sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#2c3e50" }}
            >
              From
            </Typography>
            <Typography
              sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#2c3e50" }}
            >
              To
            </Typography>
          </Box>

          {history.map((historyRow, historyIndex) => (
            <Box
              key={`history-${label}-${historyIndex}`}
              sx={{
                display: "grid",
                gridTemplateColumns: "0.8fr 1fr 1.5fr 0.9fr 0.9fr",
                gap: "0.5px",
                py: 0.5,
                px: 1.25,
                borderBottom:
                  historyIndex === history.length - 1
                    ? "none"
                    : "1px solid #a8d8e1",
                backgroundColor: historyIndex % 2 === 0 ? "#f5fafb" : "#dfe9f0",
                fontSize: "0.75rem",
                alignItems: "center",
                "&:hover": {
                  backgroundColor:
                    historyIndex % 2 === 0 ? "#e8f4f8" : "#d5e5ed",
                },
              }}
            >
              <Typography
                sx={{ ...cellText, fontSize: "0.75rem", color: "#2c3e50" }}
              >
                {getEmployeeName(historyRow.employee)}
              </Typography>

              <Typography
                sx={{ ...cellText, fontSize: "0.75rem", color: "#2c3e50" }}
              >
                {getEmployeeName(historyRow.backupEmployee)}
              </Typography>
              <Typography
                sx={{
                  ...cellText,
                  fontSize: "0.75rem",
                  color: "#0066cc",
                  fontWeight: 500,
                }}
              >
                {historyRow.from
                  ? new Date(historyRow.from)
                      .toLocaleDateString("en-GB")
                      .replace(/\//g, "-")
                  : "-"}
              </Typography>
              <Typography
                sx={{
                  ...cellText,
                  fontSize: "0.75rem",
                  color: "#0066cc",
                  fontWeight: 500,
                }}
              >
                {historyRow.to
                  ? new Date(historyRow.to)
                      .toLocaleDateString("en-GB")
                      .replace(/\//g, "-")
                  : "-"}
              </Typography>
            </Box>
          ))}
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default HistoryAccordion;
