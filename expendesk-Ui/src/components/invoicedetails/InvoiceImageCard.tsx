import React from 'react';
import { Box, Card, Stack, Typography } from '@mui/material';
import { Image } from '@mui/icons-material';
import InvoiceVisualization from '../InvoiceViewer/InvoiceVisualization'; // Adjust path as needed

interface InvoiceImageCardProps {
  file_image?: string;
  file_name?: string;
}

const InvoiceImageCard: React.FC<InvoiceImageCardProps> = ({ file_image, file_name }) => {
  console.log("file_image",file_image)
  return (
    <Box>
      <Card
        elevation={1}
        sx={(theme) => ({
          height: 350,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f9f9f9',
          borderRadius: 2,
          overflow: 'hidden',
          borderLeft: `5px solid ${theme.palette.primary.main}`,
        })}
      >
        {file_image ? (
          <InvoiceVisualization image={file_image} filename={file_name || ''} />
        ) : (
          <Stack alignItems="center" spacing={1}>
            <Image fontSize="large" color="disabled" />
            <Typography variant="body2" color="text.secondary">
              No bill attached
            </Typography>
          </Stack>
        )}
      </Card>
    </Box>
  );
};

export default InvoiceImageCard;
