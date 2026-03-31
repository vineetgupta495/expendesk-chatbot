import { Box, Typography, Container, Grid } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumbs from '../../../components/BreadCrumbs/BreadCrumbs';
import ProjectCodeSelect from './ProjectCodeSelect';
import FileUpload from './FileUpload';
import ExtractedDataForm from './ExtractedDataForm';
import SubmitActions from './SubmitActions';
import MainCard from '../../../components/MainCard/MainCard';

const SingleExpense = () => {
  const navigate = useNavigate();
  const [projectCode, setProjectCode] = useState('');
  const [extractedData, setExtractedData] = useState({
    invoiceNumber: '',
    date: '',
    amount: '',
    vendor: '',
  });

  const breadcrumbItems = [
    { label: 'Single Expense' },
  ];

  const handleFileSelect = (file: File) => {
    console.log('File selected:', file);
  };

  const handleSubmit = () => {
    console.log('Submitting:', { projectCode, extractedData });
  };

  return (
    <Container maxWidth="lg">
     
        <Box sx={{ py: 3 }}>
          <Breadcrumbs items={breadcrumbItems} />
          <MainCard>
          <Typography variant="h5" sx={{ mt: 3, mb: 4 }}>
            Upload and Submit Single Expense Bills for Reimbursement here.
          </Typography>

          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              Step 1: Choose one or more project codes to associate with this expense.
            </Typography>
            <ProjectCodeSelect onChange={setProjectCode} />
          </Box>

          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" color="primary" gutterBottom>
              Step 2: Upload the invoice (food or conveyance receipts) for processing. Key data will be automatically extracted—simply verify the details and submit the expense.
            </Typography>
            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <FileUpload onFileSelect={handleFileSelect} />
              </Grid>
              <Grid item xs={12} md={6}>
                <ExtractedDataForm
                  data={extractedData}
                  onChange={setExtractedData}
                />
              </Grid>
            </Grid>
          </Box>

          <SubmitActions
            onBack={() => navigate(-1)}
            onSubmit={handleSubmit}
          />
           </MainCard>
        </Box>
       
    </Container>
  );
};

export default SingleExpense; 