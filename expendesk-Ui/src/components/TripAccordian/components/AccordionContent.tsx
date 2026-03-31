import React from "react";
import {
  Grid,
  TableContainer,
  Paper,
  Table,
  TableBody
} from "@mui/material";
import { useTheme, Theme } from "@mui/material/styles";
import AccordionTableRow from "./AccordionTableRow";

interface AccordionColumn {
  label?: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
}

interface AccordionRowGroup {
  columns: AccordionColumn[];
}

interface AccordionContentProps {
  rowGroups: AccordionRowGroup[];
}

const AccordionContent: React.FC<AccordionContentProps> = ({ rowGroups }) => {
  const theme = useTheme() as Theme;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} style={{ paddingTop: "10px" }}>
        <TableContainer
          component={Paper}
          sx={{
            bgcolor: theme.palette.secondary.customShades?.[200],
            borderRadius: 0,
          }}
        >
          <Table>
            <TableBody>
              {(rowGroups ?? []).map((group, groupIndex) => (
                <AccordionTableRow key={groupIndex} group={group} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default AccordionContent;