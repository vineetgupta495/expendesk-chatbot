import React from "react";
import { AccordionRowGroup } from "../BasicAccordian";
import TableRow from "@mui/material/TableRow";
import { TableCell, Typography } from "@mui/material";

interface AccordionTableRowProps {
  group: AccordionRowGroup;
}

const AccordionTableRow: React.FC<AccordionTableRowProps> = ({ group }) => {
  return (
    <TableRow>
      {group.columns.map((col, colIndex) => (
        <React.Fragment key={colIndex}>
          {col.label && (
            <TableCell sx={{ padding: "5px" }}>
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {col.label}
              </Typography>
            </TableCell>
          )}
          <TableCell
            sx={{
              padding: "5px",
              textAlign: col.icon ? "center" : "left",
            }}
          >
            {col.icon || col.value || ""}
          </TableCell>
        </React.Fragment>
      ))}
    </TableRow>
  );
};

export default AccordionTableRow;