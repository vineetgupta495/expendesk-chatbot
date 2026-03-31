import {
    AccessTime as ClockIcon,
    ArrowBack as ArrowLeftIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as XCircleIcon,
    Warning as AlertCircleIcon,
    CreditScore as CreditScoreIcon,
    HourglassEmpty as HourglassIcon,
} from '@mui/icons-material';
import ArtTrackIcon from '@mui/icons-material/ArtTrack';

export const getStatusIconAndColor = (statusName: string, theme: any) => {
  switch (statusName) {
    case "Unsubmitted":
      return {
        icon: <ClockIcon />,
        color: "#757575",
        gradient: "linear-gradient(90deg, #9e9e9e, #bdbdbd)",
      };
    case "Submitted":
      return {
        icon: <ArrowLeftIcon />,
        color: theme.palette.secondary.main,
        gradient: `linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
      };
    case "Approved":
      return {
        icon: <CheckCircleIcon />,
        color: "#2e7d32",
        gradient: "linear-gradient(90deg, #43a047, #66bb6a)",
      };
    case "Rejected":
      return {
        icon: <XCircleIcon />,
        color: "#d32f2f",
        gradient: "linear-gradient(90deg, #ef5350, #e57373)",
      };
    case "Sent Back":
      return {
        icon: <AlertCircleIcon />,
        color: "#f57c00",
        gradient: "linear-gradient(90deg, #fb8c00, #ffb74d)",
      };
    case "Partially Approved":
      return {
        icon: <CreditScoreIcon />,
        color: "#7b1fa2",
        gradient: "linear-gradient(90deg, #7b1fa2, #ba68c8)",
      };
    case "In Process":
    case "Pending":
      return {
        icon: <HourglassIcon />,
        color: "#3949ab",
        gradient: "linear-gradient(90deg, #5c6bc0, #7986cb)",
      };
    // case "Pending":
    //   return {
    //     icon: <HourglassIcon />,
    //     color: "#3949ab",
    //     gradient: "linear-gradient(90deg, #5c6bc0, #7986cb)",
    //   };
      case "InWorkflow":
        return {
          icon: <ArtTrackIcon />,
          color: "#f0a03e",
          gradient: "linear-gradient(90deg,rgb(192, 165, 92),rgb(236, 145, 9))",
        };
    default:
      return {
        icon: <ClockIcon />,
        color: "#9e9e9e",
        gradient: "linear-gradient(90deg, #b0bec5, #cfd8dc)",
      };
  }
};
