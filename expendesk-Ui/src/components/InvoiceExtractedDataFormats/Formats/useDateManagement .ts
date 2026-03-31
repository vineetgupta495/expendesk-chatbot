import { useState, useEffect } from "react";
import { format } from "date-fns";
import { parseInitialDate } from "../../utis/dateParsingmethod";
import { dateFormat } from "../../../config";


interface UseDateManagementProps {
  initialDates: {
    invoice_date?: string | null;
    check_in_date?: string | null;
    check_out_date?: string | null;
    departure_date?: string | null;
    arrival_date?: string | null;
  };
  onDateUpdate: (fieldName: string, formattedDate: string) => void;
}

export const useDateManagement = ({ 
  initialDates, 
  onDateUpdate 
}: UseDateManagementProps) => {

  const [invoiceDate, setInvoiceDate] = useState<Date | null>(
    initialDates.invoice_date ? parseInitialDate(initialDates.invoice_date) : new Date()
  );

  const [checkinDate, setCheckinDate] = useState<Date | null>(
    initialDates.check_in_date ? parseInitialDate(initialDates.check_in_date) : new Date()
  );

  const [checkoutDate, setCheckoutDate] = useState<Date | null>(
    initialDates.check_out_date ? parseInitialDate(initialDates.check_out_date) : new Date()
  );

  const [departureDate, setDepartureDate] = useState<Date | null>(
    initialDates.departure_date ? parseInitialDate(initialDates.departure_date) : new Date()
  );

  const [arrivalDate, setArrivalDate] = useState<Date | null>(
    initialDates.arrival_date ? parseInitialDate(initialDates.arrival_date) : new Date()
  );

  useEffect(() => {
    if (initialDates.invoice_date !== undefined) {
      setInvoiceDate(
        initialDates.invoice_date ? parseInitialDate(initialDates.invoice_date) : new Date()
      );
    }
    if (initialDates.check_in_date !== undefined) {
      setCheckinDate(
        initialDates.check_in_date ? parseInitialDate(initialDates.check_in_date) : new Date()
      );
    }
    if (initialDates.check_out_date !== undefined) {
      setCheckoutDate(
        initialDates.check_out_date ? parseInitialDate(initialDates.check_out_date) : new Date()
      );
    }
    if (initialDates.departure_date !== undefined) {
      setDepartureDate(
        initialDates.departure_date ? parseInitialDate(initialDates.departure_date) : new Date()
      );
    }
    if (initialDates.arrival_date !== undefined) {
      setArrivalDate(
        initialDates.arrival_date ? parseInitialDate(initialDates.arrival_date) : new Date()
      );
    }
  }, [initialDates.invoice_date, initialDates.check_in_date, initialDates.check_out_date, initialDates.departure_date, initialDates.arrival_date]);

  const handleDateChange = (fieldName: string) => (newValue: Date | null) => {
    switch (fieldName) {
      case "invoice_date":
        setInvoiceDate(newValue);
        break;
      case "check_in_date":
        setCheckinDate(newValue);
        break;
      case "check_out_date":
        setCheckoutDate(newValue);
        break;
      case "departure_date":
        setDepartureDate(newValue);
        break;
      case "arrival_date":
        setArrivalDate(newValue);
        break;
    }

    if (newValue) {
      const formattedDate = format(newValue, dateFormat);
      onDateUpdate(fieldName, formattedDate);
    }
  };

  const handleSingleDateChange = (fieldName: string, newValue: Date | null) => {
    setInvoiceDate(newValue);
    if (newValue) {
      const formattedDate = format(newValue, dateFormat);
      onDateUpdate(fieldName, formattedDate);
    }
  };

  return {
    invoiceDate,
    checkinDate,
    checkoutDate,
    departureDate,
    arrivalDate,
    setInvoiceDate,
    setCheckinDate,
    setCheckoutDate,
    setDepartureDate,
    setArrivalDate,
    handleDateChange,
    handleSingleDateChange,
  };
};