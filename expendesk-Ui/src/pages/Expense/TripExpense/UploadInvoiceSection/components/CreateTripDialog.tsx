import CustomDialog from '../../../../../components/Dialog/CustomDialog';
import CreateTripComponent from './create-trip/CreateTripComponent';
import UpdateTripComponent from './update-trip/UpdateTripComponent';
import { useTranslation } from 'react-i18next';

interface CreateTripDialogProps {
    open: boolean;
    onClose: () => void;
    onGoBack: () => void;
    backSignal?: number;
    onTripCreated: (tripId: string | number | null, tripData: any) => void;
    selectedTripData?: any; 
    createTripSource?: 'new_trip' | 'update_trip'| null; 
}

const CreateTripDialog = ({
  open,
  onClose,
  onGoBack,
  onTripCreated,
  createTripSource,
  selectedTripData,
  backSignal
}: CreateTripDialogProps) => {
  const { t } = useTranslation();
  console.log("createTripSource", createTripSource);

  const renderComponent = () => {
    if (createTripSource === 'new_trip') {
      return (
        <CreateTripComponent
          onGoBack={onGoBack}
          onClose={onTripCreated}
        />
      );
    } else if (createTripSource === 'update_trip') {
      return (
        <UpdateTripComponent
          onGoBack={onGoBack}
          onClose={onTripCreated}
          selectedTripData={selectedTripData}
          backSignal={backSignal}
        />
      );
    } else {
      return null;
    }
  };

  const getDialogTitle = () => {
    if (createTripSource === 'new_trip') {
      return t('createNewTrip.title'); 
    } else if (createTripSource === 'update_trip') {
      return t('updateTrip.title'); 
    } else {
      return '';
    }
  };

  return (
    <CustomDialog
      open={open}
      onClose={onClose}
      title={getDialogTitle()}
      content={renderComponent()}
    />
  );
};

export default CreateTripDialog;