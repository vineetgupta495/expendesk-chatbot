import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useState } from 'react';

interface ProjectCodeSelectProps {
  onChange: (value: string) => void;
}

const ProjectCodeSelect = ({ onChange }: ProjectCodeSelectProps) => {
  const [selectedCode, setSelectedCode] = useState<string>('');

  const handleChange = (event: any) => {
    const value = event.target.value;
    setSelectedCode(value);
    onChange(value);
  };

  return (
    <FormControl fullWidth>
      <InputLabel id="project-code-label">Project Code(s)*</InputLabel>
      <Select
        labelId="project-code-label"
        value={selectedCode}
        label="Project Code(s)*"
        onChange={handleChange}
      >
        <MenuItem value="PC001">PC001</MenuItem>
        <MenuItem value="PC002">PC002</MenuItem>
        <MenuItem value="PC003">PC003</MenuItem>
      </Select>
    </FormControl>
  );
};

export default ProjectCodeSelect;
