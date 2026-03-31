import React, { useState } from 'react';
import { Button, Typography, Box } from '@mui/material';
import CustomDialog from '../../../../Dialog/CustomDialog';
import { VoucherExtractedData } from '../../../../../intefaces/InvoiceTypeInterface';
import InvoiceVisualization from '../../../../InvoiceViewer/InvoiceVisualization';
import BadgeLabel from '../../../../Badge/BadgeLabel';
import NavigationComponent from '../../../../InvoiceTypeHandler/NavigationComponent';
import VisibilityTwoToneIcon from '@mui/icons-material/VisibilityTwoTone';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';


interface DuplicateImageDialogProps {
  open: boolean;
  onClose: () => void;
  Currentdata: VoucherExtractedData | null;
  PreviousData: VoucherExtractedData | null;
  duplicateDraftVouchersData: VoucherExtractedData[];
  duplicateSubmittedVoucherData: VoucherExtractedData[];
  fromApproverView?: boolean; // Optional prop to indicate if it's from the approver view
}

const DuplicateImageDialog: React.FC<DuplicateImageDialogProps> = ({
  open,
  onClose,
  Currentdata,
  duplicateDraftVouchersData,
  duplicateSubmittedVoucherData,
  fromApproverView
}) => {
  // Merge both lists with a type field
  const navigate = useNavigate();
  const { t } = useTranslation()
  const combinedDuplicates = [
    ...duplicateDraftVouchersData.map((item) => ({ ...item, type: 'Draft' })),
    ...duplicateSubmittedVoucherData.map((item) => ({ ...item, type: 'Submitted' })),
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < combinedDuplicates.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleEyeIconClick = () => {
    if (selectedPreviousData) {


      let formattedInvoiceDate = null;
      if (selectedPreviousData.invoice_date) {
        const [yr, mo, dt] = selectedPreviousData.invoice_date.split('-');
        formattedInvoiceDate = `${dt}-${mo}-${yr}`;
      }

      const payload = {
        isReviewed: selectedPreviousData.type === 'Submitted',
        isTrip: !!selectedPreviousData.trip_name,
        invoice_no: selectedPreviousData.invoice_no || null,
        voucher_status: selectedPreviousData.type === 'Submitted' ? 'S' : 'D',
        invoice_start_date: formattedInvoiceDate,
        invoice_end_date: formattedInvoiceDate,
        employee_id: selectedPreviousData.employee_id ?? null,
        invoice_date: formattedInvoiceDate,
        tripId: Currentdata?.trip_id ?? null,
      };

      navigate('/dashboard/expense/reports', { state: payload });
    }
  };



  const selectedPreviousData = combinedDuplicates[currentIndex];

  const dialogContent = (
    <Box sx={{ minWidth: 300 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>

        {Currentdata && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ p: 1 }}>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Typography variant="body2">
                  <strong>{t("common.tripName")}:</strong> {Currentdata.trip_name || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.UploadedOn")}:</strong>{' '}
                  {Currentdata.updated_on
                    ? (() => {
                      const date = new Date(Currentdata.updated_on);
                      const day = String(date.getDate()).padStart(2, '0');
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const year = date.getFullYear();
                      return `${day}/${month}/${year}`;
                    })()
                    : 'N/A'}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.UploadedBy")}:</strong> {Currentdata.employee_name || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.Type")}:</strong> Current
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {selectedPreviousData && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Info Box */}
            <Box sx={{ p: 1 }}>
              {/* Trip Name and Uploaded On in one line */}
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Typography variant="body2">
                  <strong>{t("common.tripName")}:</strong> {selectedPreviousData.trip_name || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.UploadedOn")}:</strong>{' '}
                  {selectedPreviousData.updated_on
                    ? (() => {
                      const date = new Date(selectedPreviousData.updated_on);
                      const day = String(date.getDate()).padStart(2, '0');
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const year = date.getFullYear();
                      return `${day}/${month}/${year}`;
                    })()
                    : 'N/A'}
                </Typography>
              </Box>

              {/* Uploaded By and Type in one line */}
              <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.UploadedBy")}:</strong> {selectedPreviousData.employee_name || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>{t("DuplicateDialog.Type")}:</strong> {selectedPreviousData.type}

                </Typography>
                {!fromApproverView && (
                  <VisibilityTwoToneIcon
                    fontSize="small"
                    sx={{ ml: 0.5, color: 'primary.main' }}
                    onClick={handleEyeIconClick}
                  />
                )}

              </Box>
            </Box>

            {/* Navigation Component right next to info box */}
            {combinedDuplicates.length > 1 && (
              <NavigationComponent
                currentIndex={currentIndex}
                totalItems={combinedDuplicates.length}
                onNext={handleNext}
                onPrevious={handlePrevious}
              />
            )}
          </Box>
        )}
      </Box>


      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        {/* Current Image */}
        <Box sx={{ position: 'relative' }}>
          <BadgeLabel label={t("DuplicateDialog.Current")} />
          <InvoiceVisualization
            image={Currentdata?.file_url ?? ''}
            filename={Currentdata?.file_name ?? ''}
          />
        </Box>

        {/* Previously Uploaded Image with Navigation */}
        {selectedPreviousData && (
          <Box sx={{ position: 'relative' }}>

            <Box>
              <BadgeLabel
                label={`${t("DuplicateDialog.PreviouslyUploaded")} (${selectedPreviousData.type})`}
                color={selectedPreviousData.type === 'Draft' ? '#9c27b0' : '#ff9800'}
              />
            </Box>
            <InvoiceVisualization
              image={selectedPreviousData.file_url}
              filename={selectedPreviousData.file_name}
            />
          </Box>
        )}
      </Box>
    </Box>
  );

  const dialogActions = (
    <Button onClick={onClose} variant="contained" color="primary">
      {t("DuplicateDialog.GoBack")}
    </Button>
  );

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      content={dialogContent}
      actions={dialogActions}
      maxWidth="lg"
      disableEscapeKeyDown={false}
    />
  );
};

export default DuplicateImageDialog;



