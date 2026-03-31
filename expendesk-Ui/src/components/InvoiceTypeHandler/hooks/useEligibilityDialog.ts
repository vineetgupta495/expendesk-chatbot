import { useState, useCallback } from 'react';

export const useEligibilityDialog = () => {
  const [isValidationDialogOpen, setIsValidationDialogOpen] = useState(false);
  const [validationResponse, setValidationResponse] = useState<any[]>([]);
  const [eligibilityCheckSource, setEligibilityCheckSource] = useState<'submit' | 'self' | null>(null);

  const handleEligibilityCheckResponse = useCallback((response: any, source: 'submit' | 'self') => {
    if (!response.error) {
      setValidationResponse(response.data);
      setEligibilityCheckSource(source);
      setIsValidationDialogOpen(true);
    }
  }, []);

  const closeDialog = useCallback(() => {
    setIsValidationDialogOpen(false);
  }, []);

  return {
    isValidationDialogOpen,
    setIsValidationDialogOpen,
    validationResponse,
    eligibilityCheckSource,
    handleEligibilityCheckResponse,
    closeDialog
  };
};