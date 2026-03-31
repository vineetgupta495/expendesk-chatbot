import { Box, TextField, Grid } from '@mui/material';

interface ExtractedDataFormProps {
  data: {
    invoiceNumber: string;
    date: string;
    amount: string;
    vendor: string;
  };
  onChange: (data: any) => void;
}

const ExtractedDataForm = ({ data, onChange }: ExtractedDataFormProps) => {
  return (
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Invoice Number"
            value={data.invoiceNumber}
            onChange={(e) => onChange({ ...data, invoiceNumber: e.target.value })}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Date"
            type="date"
            value={data.date}
            onChange={(e) => onChange({ ...data, date: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Amount"
            type="number"
            value={data.amount}
            onChange={(e) => onChange({ ...data, amount: e.target.value })}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Vendor"
            value={data.vendor}
            onChange={(e) => onChange({ ...data, vendor: e.target.value })}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExtractedDataForm;
