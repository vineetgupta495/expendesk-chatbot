import { useState, useEffect } from "react";
import { ProjectCodeOption, CityCodeOption, TripFormData, EmployeeOption } from "./tripTypes";
import { GetProjectCode } from "../../../../../../server/api/getProjectCode";
import { PostCreateTrip } from "../../../../../../server/api/postCreateTrip";
import { authService } from "../../../../../../services/api";
import { formatDatefromddMMYYYYToyyyyMMdd } from "../../../../../../components/utis/dateParsingmethod";
import { GetAllEMployees } from "../../../../../../server/api/getAllEmployees";
import { GetEligibilityType } from "../../../../../../server/api/getEligibilityType";
import { EligibilityOption } from "./tripTypes";
import { GetAllCityForTenant } from "../../../../../../server/api/getAllCityForTenant";

export const useTripForm = () => {
  const [formData, setFormData] = useState<TripFormData>({
    tripname: "",
    startDate: null,
    endDate: null,
    selectedValue: "",
    selectedCities: [],
    selectedProjectCodesOptions: [],
    selectedProjectCodesValues: [],
    selectedCityCodesOptions: [],
    selectedCityCodesValues: [],
    selectedEmployeesOptions: [],
    selectedEmployeesValues: [],
    selectedEligibilityOptions: null,
    selectedEligibilityValue: 1,
    advanceAmount: "0",
    eligibility_type_id: 0
  });

  const [projectCodeList, setProjectCodeList] = useState<ProjectCodeOption[]>([]);
  const [cityCodeList, setCityCodeList] = useState<CityCodeOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [employeeList, setEmployeeList] = useState<EmployeeOption[]>([]);
  const [eligibilityList, setEligibilityList] = useState<EligibilityOption[]>([]);

  const employee_id = authService.getEmployeeId();

  const loadProjectCodes = async () => {
    interface ProjectCodeJSON {
      project_description: string;
      project_code: string;
    }

    const projectCodeJSONList: ProjectCodeOption[] = [];
    try {
      const response = await GetProjectCode();
      if (!response) {
        throw new Error("Network response was not ok");
      }
      const data = await response.data;

      data.map((projectCodeJSON: ProjectCodeJSON) => {
        let projectCodeWithDesc: string = projectCodeJSON["project_description"];
        projectCodeWithDesc += "(" + projectCodeJSON["project_code"] + ")";
        projectCodeJSONList.push({
          label: projectCodeWithDesc,
          value: projectCodeJSON["project_code"],
        });
      });
    } catch (error) {
      console.error("Error loading project codes:", error);
    }

    return projectCodeJSONList;
  };

  const loadCityCodes = async () => {
    interface CityCodeJSON {
      city_name: string;
      city_id: string;
    }

    const cityCodeJSONList: CityCodeOption[] = [];
    try {
      const response = await GetAllCityForTenant();
      if (!response) {
        throw new Error("Network response was not ok");
      }
      const data = await response.data;

      data.map((cityCodeJSON: CityCodeJSON) => {
        let cityIdWithDesc: string = cityCodeJSON["city_name"];
        cityCodeJSONList.push({
          label: cityIdWithDesc,
          value: cityCodeJSON["city_id"],
        });
      });
    } catch (error) {
      console.error("Error loading city codes:", error);
    }

    return cityCodeJSONList;
  };

  const fetchEmployees = async () => {
    const employeeOptions: EmployeeOption[] = [];
    const currentEmployeeId = parseInt(authService.getEmployeeId() || "0", 10);

    try {
      const response = await GetAllEMployees();
      const data = await response?.data || [];


      data
        .filter((emp: any) => emp.employee_id !== currentEmployeeId)
        .forEach((emp: any) => {
          employeeOptions.push({
            label: emp.employee_name,
            value: emp.employee_id,
          });
        });
    } catch (error) {
      console.error("Error loading employees:", error);
    }

    return employeeOptions;
  };

  const fetchEligibilities = async () => {
    const eligibilityOptions: EligibilityOption[] = [];
    const status = "T";

    try {
      const response = await GetEligibilityType(status);
      const data = response?.data || [];

      data.forEach((item: any) => {
        eligibilityOptions.push({
          eligibility_typeid: item.eligibility_typeid,
          description: item.description,
          applicable_to: item.applicable_to,
        });
      });
    } catch (error) {
      console.error("Error loading eligibility types:", error);
    }

    return eligibilityOptions;
  };




  useEffect(() => {
    loadProjectCodes()
      .then((result) => {
        setProjectCodeList(result);
      })
      .catch((error) => {
        setProjectCodeList([]);
      });
  }, []);

  useEffect(() => {
    loadCityCodes()
      .then((result) => {
        setCityCodeList(result);
      })
      .catch((error) => {
        setCityCodeList([]);
      });
  }, []);

  useEffect(() => {
    fetchEmployees()
      .then((result) => {
        setEmployeeList(result);
      })
      .catch((error) => {
        setEmployeeList([]);
      });
  }, []);


  useEffect(() => {
    fetchEligibilities()
      .then((result) => {
        setEligibilityList(result);
      })
      .catch(() => {
        setEligibilityList([]);
      });
  }, []);




  const updateFormData = (updates: Partial<TripFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const handleTripNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    if (inputValue.length > 50) {
      setErrorMessage("Trip name should be within 50 characters.");
    } else {
      setErrorMessage("");
      updateFormData({ tripname: inputValue });
    }
  };

  // const handleAdvanceAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const value = event.target.value;
  //   if (value === '' || /^\d*$/.test(value)) {
  //     const numericValue = value === '' ? 0 : parseInt(value, 10);

  //     if (numericValue <= 1000000) {
  //       updateFormData({ advanceAmount: numericValue });
  //       setErrorMessage('');
  //     } else {
  //       setErrorMessage('Advance amount cannot exceed 1000000');
  //     }
  //   }
  // };
// const handleAdvanceAmountChange = (
//   event: React.ChangeEvent<HTMLInputElement>
// ) => {
//   const value = event.target.value;

//   // allow empty OR digits only
//   if (value === '' || /^\d*$/.test(value)) {
//     if (value !== '' && parseInt(value, 10) > 1000000) {
//       setErrorMessage('Advance amount cannot exceed 1000000');
//       return;
//     }

//     updateFormData({ advanceAmount: value }); // ✅ store string
//     setErrorMessage('');
//   }
// };
const handleAdvanceAmountChange = (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  let value = event.target.value;

  // allow digits only
  if (!/^\d*$/.test(value)) return;

  // if user clears input → reset to "0"
  if (value === "") {
    updateFormData({ advanceAmount: "0" });
    setErrorMessage("");
    return;
  }

  // remove leading zero (when user starts typing)
  if (value.length > 1 && value.startsWith("0")) {
    value = value.replace(/^0+/, "");
  }

  // max validation
  if (parseInt(value, 10) > 1000000) {
    setErrorMessage("Advance amount cannot exceed 1000000");
    return;
  }

  updateFormData({ advanceAmount: value });
  setErrorMessage("");
};

  const handleProjectCodeChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: ProjectCodeOption[]
  ) => {
    const selectedCodeValues = newValue.map((code) => code.value);
    updateFormData({
      selectedProjectCodesOptions: newValue,
      selectedProjectCodesValues: selectedCodeValues,
    });
  };

  const handleCityCodeChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: CityCodeOption[]
  ) => {
    const selectedCodeValues = newValue.map((code) => code.value);
    updateFormData({
      selectedCityCodesOptions: newValue,
      selectedCityCodesValues: selectedCodeValues,
    });
  };

  const handleEmployeeChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: EmployeeOption[]
  ) => {
    const selectedIds = newValue.map(emp => emp.value);
    updateFormData({
      selectedEmployeesOptions: newValue,
      selectedEmployeesValues: selectedIds,
    });
  };


  const handleEligibilityChange = (
    event: React.ChangeEvent<{ value: unknown }>
  ) => {
    const selectedId = parseInt(event.target.value as string, 10);
    const selectedOption = eligibilityList.find(
      (option) => option.eligibility_typeid === selectedId
    );

    updateFormData({
      selectedEligibilityOptions: selectedOption || null,
      selectedEligibilityValue: selectedId,
    });
  };





  const submitTrip = async () => {
    setIsLoading(true);

    if (!formData.startDate || !formData.endDate || !formData.tripname || !formData.selectedEligibilityValue || formData.selectedCityCodesValues.length === 0) {
      setIsLoading(false);
      throw new Error("Please enter Trip name , Trip start and end date and city properly.");
    }

    console.log("formData",formData)

    const requestData = {
      from_date: formatDatefromddMMYYYYToyyyyMMdd(formData.startDate?.toISOString() || ""),
      to_date: formatDatefromddMMYYYYToyyyyMMdd(formData.endDate?.toISOString() || ""),
      trip_name: formData.tripname,
      employee_id: employee_id,
      expense_status: "D",
      city_id: formData.selectedCityCodesValues,
      project_id: formData.selectedProjectCodesValues,
      employee_ids: formData.selectedEmployeesValues,
      cost_id: [],
      advance_amount: formData.advanceAmount,
      eligibility_type_id: formData.selectedEligibilityValue,
      is_overlapping_matched_required: false
      //selectedEligibilityOptions: formData.selectedEligibilityOptions
    };

    try {
      const response = await PostCreateTrip(requestData);
      //const response = null;
      if (response) {
        const responseData = await response.data;
        console.log('responseData', responseData)
        return {
          tripId: responseData.TripId,
          tripData: {
            ...requestData,
            project_code_list: requestData.project_id,
            description: formData.selectedEligibilityOptions?.description || ''
          },
        };
      } else {
        throw new Error("Unable to create trip. Please try again.");
      }
    } catch (error) {
      console.error("Error creating trip:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      tripname: "",
      startDate: null,
      endDate: new Date(),
      selectedValue: "",
      selectedCities: [],
      selectedProjectCodesOptions: [],
      selectedProjectCodesValues: [],
      selectedCityCodesOptions: [],
      selectedCityCodesValues: [],
      selectedEmployeesOptions: [],
      selectedEmployeesValues: [],
      selectedEligibilityOptions: null,
      selectedEligibilityValue: null,
      advanceAmount: "0",
      eligibility_type_id: 0 
    });
    setErrorMessage("");
  };

  return {
    formData,
    projectCodeList,
    cityCodeList,
    employeeList,
    eligibilityList,
    isLoading,
    errorMessage,
    updateFormData,
    handleTripNameChange,
    handleAdvanceAmountChange,
    handleProjectCodeChange,
    handleCityCodeChange,
    handleEmployeeChange,
    handleEligibilityChange,
    submitTrip,
    resetForm,
  };
};
