import * as React from "react";
import { styled, useTheme, Theme } from "@mui/material/styles";
import StepConnector, {
  stepConnectorClasses,
} from "@mui/material/StepConnector";
import Check from "@mui/icons-material/Check";
import VideoLabelIcon from "@mui/icons-material/VideoLabel";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CompareIcon from "@mui/icons-material/Compare";
import LuggageIcon from "@mui/icons-material/Luggage";
import { StepIconProps } from "@mui/material/StepIcon";
import Stack from "@mui/material/Stack";

interface QontoStepIconProps {
  active?: boolean;
  completed?: boolean;
  className?: string;
}

interface ColorlibStepIconPropsInternal {
  active?: boolean;
  completed?: boolean;
  className?: string;
  icon: number;
}

interface QontoStepIconRootProps {
  theme: Theme;
  ownerState: {
    active: boolean;
  };
}

const QontoStepIconRoot = styled('div')<QontoStepIconRootProps>(
  ({ theme, ownerState }) => ({
    color: theme.palette.mode === "dark" ? theme.palette.grey[700] : "#eaeaf0",
    display: "flex",
    height: 22,
    alignItems: "center",
    ...(ownerState.active && {
      color: "#784af4",
    }),
    "& .QontoStepIcon-completedIcon": {
      color: "#784af4",
      zIndex: 1,
      fontSize: 18,
    },
    "& .QontoStepIcon-circle": {
      width: 8,
      height: 8,
      borderRadius: "50%",
      backgroundColor: "currentColor",
    },
  })
);

// QontoStepIcon component
const QontoStepIcon: React.FC<QontoStepIconProps> = ({ 
  active = false, 
  completed = false, 
  className 
}) => {
  const theme = useTheme();
  
  return (
    <QontoStepIconRoot ownerState={{ active }} className={className} theme={theme}>
      {completed ? (
        <Check className="QontoStepIcon-completedIcon" />
      ) : (
        <div className="QontoStepIcon-circle" />
      )}
    </QontoStepIconRoot>
  );
};

// Custom styled connector for Colorlib style stepper
const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 12,
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        "linear-gradient( 95deg,rgb(150 180 205 / 84%) 0%,rgb(86 72 190) 50%,rgb(66 10 64) 100%)",
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        "linear-gradient( 95deg,rgb(150 180 205 / 84%) 0%,rgb(86 72 190) 50%,rgb(66 10 64) 100%)",
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor:
      theme.palette.mode === "dark" ? theme.palette.grey[800] : "#eaeaf0",
    borderRadius: 1,
  },
}));

// Type for the ColorlibStepIconRoot props
interface ColorlibStepIconRootProps {
  theme: Theme;
  ownerState: {
    active: boolean;
    completed: boolean;
  };
}

// Custom styled root component for Colorlib style step icon
const ColorlibStepIconRoot = styled('div')<ColorlibStepIconRootProps>(
  ({ theme, ownerState }) => ({
    backgroundColor:
      theme.palette.mode === "dark" ? theme.palette.grey[700] : "#ccc",
    zIndex: 1,
    color: "#fff",
    width: 27,
    height: 27,
    display: "flex",
    borderRadius: "50%",
    justifyContent: "center",
    alignItems: "center",
    transition: "transform 0.3s ease-in-out", // Adding transition for smooth effect

    ...(ownerState.active && {
      backgroundImage:
        "linear-gradient( 136deg, rgb(252 249 247 / 80%) 0%, rgb(48 26 135 / 90%) 50%, rgb(119 18 116) 100%);",
      boxShadow: "0 5px 30px 0 rgba(87, 0, 124, 0.7)", // Increased boxShadow for the active step
      transform: "scale(1.2)", // Adjust the scale factor to make it slightly bigger
    }),

    ...(ownerState.completed && {
      backgroundImage:
        "linear-gradient( 136deg, rgb(252 249 247 / 80%) 0%, rgb(48 26 135 / 90%) 50%, rgb(119 18 116) 100%);",
    }),
  })
);

// Define the icons mapping interface
interface IconsMapping {
  [key: number]: React.ReactNode;
}

// Internal ColorlibStepIcon implementation
const ColorlibStepIconInternal: React.FC<ColorlibStepIconPropsInternal> = ({ 
  active = false, 
  completed = false, 
  className, 
  icon 
}) => {
  const theme = useTheme();
  
  const icons: IconsMapping = {
    1: <LuggageIcon style={{ fontSize: "1.05rem" }} />,
    2: <CloudUploadIcon style={{ fontSize: "1.05rem" }} />,
    3: <CompareIcon style={{ fontSize: "1.05rem" }} />,
    4: <VideoLabelIcon style={{ fontSize: "1.05rem" }} />,
  };

  return (
    <ColorlibStepIconRoot 
      theme={theme} 
      ownerState={{ completed, active }} 
      className={className}
    >
      {icons[icon]}
    </ColorlibStepIconRoot>
  );
};

// Wrapper component that conforms to MUI's StepIconProps interface
const ColorlibStepIcon: React.FC<StepIconProps> = (props) => {
  // Convert the icon from ReactNode to number
  const iconNumber = typeof props.icon === 'number' 
    ? props.icon 
    : String(props.icon) === 'NaN' ? 1 : Number(String(props.icon));

  return (
    <ColorlibStepIconInternal
      active={props.active}
      completed={props.completed}
      className={props.className}
      icon={iconNumber}
    />
  );
};

// Custom styled Stack component
const CustomStack = styled(Stack)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  padding: '1px'
}));

export { ColorlibConnector, ColorlibStepIcon, QontoStepIcon, CustomStack };