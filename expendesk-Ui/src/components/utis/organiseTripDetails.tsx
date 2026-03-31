import { TripData } from "../../intefaces/TripDataInterface";


export const extractTripDetails = (
  tripDeatils: any[] | Record<string, any> | undefined
): { tripId?: string; trip_data?: TripData } => {
  if (Array.isArray(tripDeatils)) {
    const {
      trip_id,
      from_date,
      to_date,
      trip_name,
      employee_id,
      expense_status,
      project_id,
      cost_id,
      city_id,
      description,
      eligibility_type_id
    } = tripDeatils.length > 0 ? tripDeatils[0] : {} as any;

    return {
      tripId: trip_id,
      trip_data: {
        from_date,
        to_date,
        trip_name,
        employee_id,
        expense_status,
        project_id,
        cost_id,
        city_id,
        description,
        eligibility_type_id,
      },
    };
  } else if (tripDeatils) {
    const {
      trip_id,
      from_date,
      to_date,
      trip_name,
      employee_id,
      expense_status,
      project_id,
      cost_id,
      city_id,
      description,
      eligibility_type_id
    } = tripDeatils as any;

    return {
      tripId: trip_id,
      trip_data: {
        from_date,
        to_date,
        trip_name,
        employee_id,
        expense_status,
        project_id,
        cost_id,
        city_id,
        description,
        eligibility_type_id
      },
    };
  }

  return { tripId: undefined, trip_data: undefined };
};