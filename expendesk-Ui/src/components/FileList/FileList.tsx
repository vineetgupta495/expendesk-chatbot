import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import MainCard from '../MainCard/MainCard';
import InsertPhotoTwoToneIcon from "@mui/icons-material/InsertPhotoTwoTone";
import { useTranslation } from 'react-i18next';
import ConfirmYesNoDialog from '../Dialog/YesNoDialog';


interface File {
  name: string;
  size: number;
}

interface FileListProps {
  files: File[];
  onDelete: (index: number) => void;
  draftFileData?: any[];
  savedFileData?: any[];
}

const FileList: React.FC<FileListProps> = ({ files, onDelete, draftFileData = [], savedFileData = [] }) => {
  const { t } = useTranslation();
  // -----------------------------
  // Delete confirmation state
  // -----------------------------
  const [openConfirmModal, setOpenConfirmModal] = React.useState(false);
  const [deleteIndex, setDeleteIndex] = React.useState<number | null>(null);

  // -----------------------------
  // Handle delete icon click
  // -----------------------------
  const handleDeleteClick = (index: number) => {
    setDeleteIndex(index);
    setOpenConfirmModal(true); // open confirmation modal
  };

  // -----------------------------
  // Confirm deletion
  // -----------------------------
  const handleDeleteConfirmed = () => {
    if (deleteIndex !== null) {
      onDelete(deleteIndex);
      setDeleteIndex(null);
    }
    setOpenConfirmModal(false);
  };
 const getParsedItem = (item: any) =>
  typeof item === "string" ? JSON.parse(item) : item;

let parsedDraftFiles: any[] = [];

if (Array.isArray(draftFileData)) {
  parsedDraftFiles = draftFileData.map(getParsedItem);
} else if (
  draftFileData &&
  Array.isArray((draftFileData as any).voucher_drafts)
) {
  parsedDraftFiles = (draftFileData as any).voucher_drafts.map(getParsedItem);
}

const parsedSavedFiles = Array.isArray(savedFileData)
  ? savedFileData.map(getParsedItem)
  : [];

const hasNoFiles =
  files.length === 0 &&
  parsedDraftFiles.length === 0 &&
  parsedSavedFiles.length === 0;
  if (hasNoFiles) {
    return (
      <MainCard
        sx={{
          borderRadius: 0,
          padding: 0,
          height: 270,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {t('fileList.noFiles')}
        </Typography>
      </MainCard>
    );
  }

  return (
    <MainCard
      sx={{
        borderRadius: 0,
        padding: 1,
        height: 270,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}
    >
      {files.length > 0 && (
        <>
          <Typography variant="subtitle1" sx={{ mb: 1, px: 1 }}>
            {t('fileList.newFiles')}: {files.length}
          </Typography>
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <List dense>
              {files.map((file, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleDeleteClick(index)}
                    >
                      <DeleteIcon color="error" />
                    </IconButton>
                  }
                >
                  <ListItemIcon>
                    <InsertPhotoTwoToneIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.name}
                    secondary={`Size: ${(file.size / 1024).toFixed(2)} KB`}
                  />
                </ListItem>
              ))}
            </List>
            <ConfirmYesNoDialog
                    open={openConfirmModal}
                    onClose={() => setOpenConfirmModal(false)}
                    title={t("selfValidation.EditVouchersDialog.ConfirmDelete")}
                    message={t("selfValidation.EditVouchersDialog.Areyousureyouwanttodeleteinvoice")}
                    onYes={handleDeleteConfirmed}
                  />
          </Box>
        </>
      )}

      {parsedDraftFiles.length > 0 && (
        <>
          <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, px: 1 }}>
            {t('fileList.draftSavedFiles')} :
          </Typography>
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <List dense>
              {parsedDraftFiles.map((file:any, index:any) => (
                <ListItem key={`static-${index}`}>
                  <ListItemIcon>
                    <InsertPhotoTwoToneIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.file_name || 'Expense Without Physical Invoice'}
                    secondary={file.uploaded_at ? `Uploaded at: ${file.uploaded_at}` : undefined}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </>
      )}
      {parsedSavedFiles.length > 0 && (
        <>
          <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, px: 1 }}>
            Reviewed Files:
          </Typography>
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <List dense>
              {parsedSavedFiles.map((file, index) => (
                <ListItem key={`saved-${index}`}>
                  <ListItemIcon>
                    <InsertPhotoTwoToneIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.file_name || 'Expense Without Physical Invoice'}
                    secondary={file.uploaded_at ? `Uploaded at: ${file.uploaded_at}` : undefined}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </>
      )}
    </MainCard>
  );
};

export default FileList;
