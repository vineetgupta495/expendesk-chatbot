//components/InfoRow.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import i18n from '../../i18n';

type InfoRowProps = {
  label: string;
  value?: string;
  color?: string;
  fontWeight?: number;
};

const InfoRow: React.FC<InfoRowProps> = ({ label, value, color, fontWeight }) => (
  <Box display="flex" alignItems="center" gap={1} dir={i18n.dir()}>
    <InfoOutlinedIcon sx={{ fontSize: 18 }} color="primary" />
    <Typography variant="subtitle2" color={color} fontWeight={fontWeight}>
      <strong>{label}:</strong> {value}
    </Typography>
  </Box>
);

export default InfoRow;



