// src/components/InvoiceViewer/iconMap.tsx

import React from 'react';
import {
    ReceiptLong, CalendarMonth, Business, Person, CorporateFare,
    LocationCity, Paid, Info,
    VerifiedUser
} from '@mui/icons-material';

const iconMap: Record<string, React.ReactNode> = {
  "invoiceField.invoiceNo": <ReceiptLong fontSize="small" />,
  "invoiceField.invoiceDate": <CalendarMonth fontSize="small" />,
  "invoiceField.date": <CalendarMonth fontSize="small" />,
  "invoiceField.voucherId": <ReceiptLong fontSize="small" />,
  "invoiceField.checkIn": <CalendarMonth fontSize="small" />,
  "invoiceField.checkOut": <CalendarMonth fontSize="small" />,
  "invoiceField.arrival": <CalendarMonth fontSize="small" />,
  "invoiceField.departure": <CalendarMonth fontSize="small" />,
  "invoiceField.merchant": <Business fontSize="small" />,
  "invoiceField.guest": <Person fontSize="small" />,
  "invoiceField.company": <CorporateFare fontSize="small" />,
  "invoiceField.city": <LocationCity fontSize="small" />,
  "invoiceField.state": <LocationCity fontSize="small" />,
  "invoiceField.claimedAmount": <Paid fontSize="small" />,
  "invoiceField.totalAmount": <Paid fontSize="small" />,
  "invoiceField.invoiceType": <Info fontSize="small" />,
  "invoiceField.expenseStatus": <Info fontSize="small" />,
  "invoiceField.cgst": <Info fontSize="small" />,
  "invoiceField.sgst": <Info fontSize="small" />,
  "invoiceField.currency": <Info fontSize="small" />,
  "invoiceField.paymentMode": <Info fontSize="small" />,
  "invoiceField.category": <Info fontSize="small" />,
  "invoiceField.remarks": <Info fontSize="small" />,
  "invoiceField.advanceReturn": <Info fontSize="small" />,
  "invoiceField.personalPayment": <Info fontSize="small" />,
  "invoiceField.liquor": <Info fontSize="small" />,
  "invoiceField.consolidationDate": <CalendarMonth fontSize="small" />,
  "invoiceField.gstNumber": <Info fontSize="small" />,
  "invoiceField.amount": <Paid fontSize="small" />,
  "invoiceField.amountClaimed": <Paid fontSize="small" />,
  "invoiceField.sgstAmount": <Info fontSize="small" />,
  "invoiceField.cgstAmount": <Info fontSize="small" />,
  "invoiceField.spentAt": <Business fontSize="small" />,
  "invoiceField.cityName": <LocationCity fontSize="small" />,
  "invoiceField.previouslyApprovedAmount": <Paid fontSize="small" />,
  "invoiceField.previouslyApprovedBy": <VerifiedUser fontSize="small" />
};


export default iconMap;
