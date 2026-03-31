export interface PendingRegistration {
    client_id: number;
    client_code: string | null;
    client_name: string;
    city_name: string;
    state_name: string;
    country_name: string;
    address_line1: string;
    address_line2: string;
    contact_person_name: string;
    contact_person_email_id: string;
    email_id: string;
    start_date: string;
    end_date: string | null;
    registration_status: string;
    created_on: string;
    updated_on: string;
    max_with_bill_invoice?: number;
    max_without_bill_invoice?: number;
    trial_days?: number;
    no_of_seats?: number;
    max_approval_levels?: number;
    trial_started_on?: string;   // ✅ Added
    extension_history?: ExtensionHistory[]; // ✅ Added
}

export interface ExtensionHistory {
    extension_date: string;
    trial_days: number;
    no_of_seats: number;
    max_with_bill_invoice: number;
    max_without_bill_invoice: number;
    max_approval_levels: number;
}