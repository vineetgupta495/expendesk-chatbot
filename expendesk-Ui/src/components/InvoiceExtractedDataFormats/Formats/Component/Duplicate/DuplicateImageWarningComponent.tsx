import React, { useState } from 'react'; 
import { Link, Alert } from '@mui/material'; 
import WarningIcon from '@mui/icons-material/Warning'; 
import { VoucherExtractedData } from '../../../../../intefaces/InvoiceTypeInterface'; 
import DuplicateImageDialog from './DuplicateImageDialogComponent';
import { useTranslation } from 'react-i18next';
 
interface DuplicateImageWarningProps { 
  data: VoucherExtractedData; 
  duplicateDraftVouchersData : VoucherExtractedData[];
  duplicateSubmittedVoucherData: VoucherExtractedData[];
} 
 
const DuplicateImageWarningComponent: React.FC<DuplicateImageWarningProps> = ({ 
  data ,
  duplicateDraftVouchersData,
  duplicateSubmittedVoucherData
}) => { 
  const [dialogOpen, setDialogOpen] = useState(false);
  const [duplicateVoucherData, setDuplicateVoucherData] = useState<VoucherExtractedData | null>(null);

const {t} =useTranslation()

  const handleLinkClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    setDialogOpen(true);
  };
  
  

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDuplicateVoucherData(null);
  };

  return ( 
    <>
      <Alert  
        severity="warning" 
        icon={<WarningIcon color="warning" />} 
        sx={{ 
          backgroundColor: '#FFF3F4', 
          border: '1px solid #FFE7E7', 
          marginBottom: "5px", 
          borderRadius: 1, 
          padding: '0px 16px', 
          '& .MuiAlert-icon': { 
            color: '#FF4D4F' 
          } 
        }} 
      > 
        <Link
          component="button"
          variant="body1"
          color="error"
          onClick={handleLinkClick}
          sx={{
            textDecoration: 'underline',
            cursor: 'pointer',
            '&:hover': {
              textDecoration: 'underline',
            }
          }}
        >
          {t("DuplicateDialog.PotentialDuplicate")}
        </Link>
      </Alert> 

      <DuplicateImageDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        Currentdata={data}
        PreviousData= {duplicateVoucherData}
        duplicateDraftVouchersData={duplicateDraftVouchersData}
        duplicateSubmittedVoucherData={duplicateSubmittedVoucherData}
        fromApproverView={false}
      />
    </>
  ); 
}; 
 
export default DuplicateImageWarningComponent;