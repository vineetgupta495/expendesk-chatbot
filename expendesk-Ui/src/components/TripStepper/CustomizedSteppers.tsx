import * as React from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import { ColorlibConnector, ColorlibStepIcon } from "./StepperStyle";
import { useTranslation } from 'react-i18next';



interface CustomizedSteppersProps {
  CurrStep: number;
  onStepClick?: (stepIndex: number, path: string) => void;
}

const CustomizedSteppers: React.FC<CustomizedSteppersProps> = ({
  CurrStep,
  onStepClick
}) => {
  const { t } = useTranslation();

  const steps: { label: string; path: string }[] = [
    { label: t('stepper.step1'), path: "/dashboard/expense/progress" },
    { label: t('stepper.step2'), path: "/dashboard/expense/dataview" },
  ];
  const handleStepClick = (stepIndex: number) => {
    if (stepIndex < CurrStep && onStepClick) {
      const { path } = steps[stepIndex];
      onStepClick(stepIndex, path);
    }
  };

  return (
    <Stepper
      alternativeLabel
      activeStep={CurrStep}
      connector={<ColorlibConnector />}
      sx={{
        display: "flex",
        width: "100%",
        "& .MuiStepLabel-label": {
          marginTop: "1px !important"
        }
      }}
    >
      {steps.map((step, index) => {
        const isClickable = index < CurrStep;

        return (
          <Step key={step.label}>
            <StepLabel
              StepIconComponent={ColorlibStepIcon}
              onClick={() => {
                if (isClickable) handleStepClick(index);
              }}
              sx={{
                cursor: isClickable ? "pointer" : "default",
                "& .MuiStepLabel-label": {
                  cursor: isClickable ? "pointer" : "default",
                  "&:hover": {
                    color: isClickable ? "primary.main" : "inherit"
                  }
                },
                "& .MuiStepLabel-iconContainer": {
                  cursor: isClickable ? "pointer" : "default",
                  "&:hover": {
                    opacity: isClickable ? 0.8 : 1
                  }
                }
              }}
            >
              {step.label}
            </StepLabel>
          </Step>
        );
      })}
    </Stepper>
  );
};

export default CustomizedSteppers;
