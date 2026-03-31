import React from "react";
import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  styled,
  InputBase,
  SelectChangeEvent,
} from "@mui/material";

// Props type definition
interface ApprovalStatusDropdownProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
}

const BootstrapInput = styled(InputBase)(({ theme }) => ({
  "& .MuiInputBase-input": {
    borderRadius: 4,
    marginTop: "5px",
    position: "relative",
    backgroundColor: theme.palette.background.paper,
    border: "1px solid #ced4da",
    padding: "9px 26px 10px 12px",
    transition: theme.transitions.create(["border-color", "box-shadow"]),
    "&:focus": {
      borderRadius: 4,
      borderColor: "#80bdff",
      boxShadow: "0 0 0 0.2rem rgba(0,123,255,.25)",
    },
  },
}));

const ApprovalStatusDropdown: React.FC<ApprovalStatusDropdownProps> = ({
  selectedStatus,
  onStatusChange,
}) => {
  const handleChange = (event: SelectChangeEvent<string>) => {
    onStatusChange(event.target.value);
  };

  return (
    <FormControl
      className="my-select"
      variant="outlined"
      sx={{ minWidth: 120, height: "45px" }}
    >
      <InputLabel id="approval-status-label">
        <div style={{ marginBottom: "5px" }}>
          <b> Approval Status </b>
        </div>
      </InputLabel>
      <Select
        labelId="approval-status-label"
        value={selectedStatus}
        onChange={handleChange}
        label="Approval Status"
        input={<BootstrapInput />}
      >
        <MenuItem value="All">All</MenuItem>
        <MenuItem value="Approved">Approved</MenuItem>
        <MenuItem value="Rejected">Rejected</MenuItem>
        <MenuItem value="In Approval Process">In Approval Process</MenuItem>
        <MenuItem value="Submitted">Submitted</MenuItem>
      </Select>
    </FormControl>
  );
};

export default ApprovalStatusDropdown;
