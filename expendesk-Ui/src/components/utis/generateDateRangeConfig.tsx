import { invoiceDateRange } from "../../config";
import { DateRangeConfig } from "../../intefaces/DateRangeInterface";
import { TripData } from "../../intefaces/TripDataInterface";
import { VoucherExtractedData } from "../../intefaces/InvoiceTypeInterface";


function formatDateToDDMMYYYY(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

export function generateInvoiceDateRangeConfig(tripData: TripData | null | undefined): DateRangeConfig {
    if (!tripData?.from_date || !tripData?.to_date) {
        return invoiceDateRange;
    }

    const [fromYear, fromMonth, fromDay] = tripData.from_date.split("-").map(Number);
    const [toYear, toMonth, toDay] = tripData.to_date.split("-").map(Number);

    const minDate = new Date(fromYear, fromMonth - 1, fromDay);
    const maxDateOriginal = new Date(toYear, toMonth - 1, toDay);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize time

    let adjustedMaxDate = maxDateOriginal;

    if (minDate <= today && maxDateOriginal > today) {
        adjustedMaxDate = today;
    }

    const isMinDateToday = minDate.getTime() === today.getTime();

    return {
        minDate,
        maxDate: adjustedMaxDate,
        errorMessage: isMinDateToday
            ? "You can not select a date other than present date"
            : `Please select a date between ${formatDateToDDMMYYYY(minDate)} and ${formatDateToDDMMYYYY(adjustedMaxDate)}`
    };
}


export function generateCheckinCheckoutDateRangeConfig(voucherData: VoucherExtractedData | null | undefined): DateRangeConfig {
    if (!voucherData?.check_in_date || !voucherData?.check_out_date) {
        return invoiceDateRange;
    }

    const [fromYear, fromMonth, fromDay] = voucherData.check_in_date.split("-").map(Number);
    const [toYear, toMonth, toDay] = voucherData.check_out_date.split("-").map(Number);

    const minDate = new Date(fromYear, fromMonth - 1, fromDay);
    const maxDateOriginal = new Date(toYear, toMonth - 1, toDay);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize time

    let adjustedMaxDate = maxDateOriginal;

    if (minDate <= today && maxDateOriginal > today) {
        adjustedMaxDate = today;
    }

    const isMinDateToday = minDate.getTime() === today.getTime();

    return {
        minDate,
        maxDate: adjustedMaxDate,
        errorMessage: isMinDateToday
            ? "You can not select a date other than present date"
            : `Please select a date between ${formatDateToDDMMYYYY(minDate)} and ${formatDateToDDMMYYYY(adjustedMaxDate)}`
    };
}