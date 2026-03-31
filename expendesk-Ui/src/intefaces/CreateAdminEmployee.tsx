export interface CreateAdminEmployee {
    client_id: number;
    client_code: string;
    client_name: string;
    city_name: string;
    state_name: string;
    country_name: string;
    address_line1: string;
    address_line2: string;
    contact_person_name: string;
    contact_person_email_id: string;
    email_id: string;
    schema_name: string;
    start_date: string;
    end_date: string | null;
    db_url: string;
    db_username: string;
    db_password: string;
    registration_status: string;
    admin_user_created: string;
    is_deleted: string;
    reason_deleted: string | null;
    created_on: string;
    updated_on: string;
}