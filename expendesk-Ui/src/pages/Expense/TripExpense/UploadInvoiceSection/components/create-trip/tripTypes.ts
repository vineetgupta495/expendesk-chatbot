export interface FormChangeHandlerProps {
  formIsValid: boolean;
}

export interface CreateTripComponentProps {
  onGoBack: () => void;
  onClose?: (tripId: number | null, tripData: any) => void;
}

export interface UpdateTripComponentProps {
  onGoBack: () => void;
  onClose?: (tripId: number | null, tripData: any) => void;
  backSignal?: number;
  selectedTripData?: any; 
}

export interface ProjectCodeOption {
  label: string;
  value: string;
}

export interface CostCodeOption {
  label: string;
  value: string;
}

export interface CityCodeOption {
  label: string;
  value: string;
}

export interface EmployeeOption {
  label: string;
  value: string;
}

export interface EligibilityOption {
  eligibility_typeid: number;
  description: string;
  applicable_to: string;
}


export interface TripFormData {
  tripname: string;
  startDate: Date | null;
  endDate: Date | null;
  selectedValue: string;
  selectedCities: string[];
  selectedProjectCodesOptions: ProjectCodeOption[];
  selectedProjectCodesValues: string[];
  selectedCityCodesOptions: CityCodeOption[];
  selectedCityCodesValues: string[];

  selectedEmployeesOptions: EmployeeOption[];
  selectedEmployeesValues: string[];
  selectedEligibilityOptions: EligibilityOption | null;
  selectedEligibilityValue: number | null;
  advanceAmount: string;
  eligibility_type_id: number;

}


export interface TripDataType {
  trip_id?: number;
  trip_name?: string;
  from_date?: string;
  to_date?: string;
  advance_amount?: string
}
