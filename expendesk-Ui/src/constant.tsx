export const GET_PROJECT_CODE_URL = "/project-cost-info/project-info";
export const GET_CITY_URL = "/trip/allcities";
export const GET_ALL_CITIES_URL = "/trip/allcitiesTenant";
export const POST_UPDATE_CITY_URL = "/trip/updatecity";
export const POST_UPDATE_TIER_URL = "/trip/updatetier";
export const GET_STATE_URL = "/trip/allstates";
export const GET_TIERS_URL = "/trip/alltiers";
export const GET_COUNTRY_URL = "/trip/allcountries";
export const POST_CREATE_TRIP_URL = "/trip/tripdetails";
export const POST_UPDATE_TRIP_URL = "/trip/update-trip";
export const UPLOAD_IMAGE_FOR_SCANNING_URL = "/image/uploadimg"
export const SAVE_EXTRECTED_DATA_AS_DRAFT_URL = "/vouchers-draft/save";
export const SAVE_VOUCHER_REMARKS = "/vouchers/save-remarks";
export const SAVE_VOUCHER_URL = "/vouchers/save";
export const APPROVER_RESUBMIT_URL = "/workflow/workflow-action/resend-query-by-approver";

export const GET_VOUCHER_REMARKS = (payload: any) => `/vouchers/remarks?consolidationDate=${payload.consolidation_date}&expenseTypeId=${payload.expense_type_id}`;

export const GET_CREATE_TRIP_URL = "/trip/get-trips-for-employee";
export const getDraftTripData = (employee_id: string | number) => `${GET_CREATE_TRIP_URL}/d/${employee_id.toString()}`;
export const getSubmittedTripData = (employee_id: string | number) => `${GET_CREATE_TRIP_URL}/s/${employee_id.toString()}`;

export const GET_TRIP_LIST_URL = "/trip/trip-details";
export const getVoucherDetailsUnderTrip = (tripId: number) => `${GET_TRIP_LIST_URL}/${tripId}`;

export const GET_CITY_FROM_TRIP_URL = "/trip/highest-tier-city";

export const getCityFromTrip = (tripId: number) => `${GET_CITY_FROM_TRIP_URL}/${tripId}`;

export const GET_TRIP_DETAILS_URL = "/trip/getTripInfo";
export const getTripDetailsData = (trip_id: string | number) => `${GET_TRIP_DETAILS_URL}/${trip_id.toString()}`;

export const GET_ELIGIBILITY_TYPE_URL = "/trip/eligibility-type";
export const getEligibilityType = (status: string) => `${GET_ELIGIBILITY_TYPE_URL}/${status}`;

export const POST_WITHDRAW_TRIP_URL = "/trip/delete-trip-by-id";

export const GET_VOUCHER_DRAFT_LIST_NON_TRIP_URL = "/vouchers-draft/non-trip/employee";
export const getVoucherDrafNonTriptList = (employee_id: string | number) => `${GET_VOUCHER_DRAFT_LIST_NON_TRIP_URL}/${employee_id.toString()}`;

export const GET_MONTHWISE_EXPENSE_URL = "/dashboard/monthwise-expenses";

export const getMonthwiseExpenseList = (employee_id: string | number, selectedYear: string | number) =>
  `${GET_MONTHWISE_EXPENSE_URL}/${employee_id.toString()}/${selectedYear.toString()}`;

export const GET_UNSUBMITTED_VOUCHER_LIST_URL = "/workflow/unsubmitted/voucher/count";
export const getUnsubmittedVoucherList = (employee_id: string | number) =>
  `${GET_UNSUBMITTED_VOUCHER_LIST_URL}/${employee_id.toString()}`;


export const GET_NOTIFICATION_BY_ROLE_ID_URL = "/api/notifications";
export const getNotifications = (roleId: string | number, employeeId: string | number) =>
  `${GET_NOTIFICATION_BY_ROLE_ID_URL}?roleId=${roleId.toString()}&employeeId=${employeeId.toString()}`;

export const GET_VOUCHER_DRAFT_BY_TRIP_URL = "/trip/vouchers-draft";
export const getVoucherDraftByTrip = (trip_id: string | number) => `${GET_VOUCHER_DRAFT_BY_TRIP_URL}/${trip_id.toString()}`;


export const GET_VOUCHER_DRAFT_NON_TRIP_BY_STATUS_URL = "/vouchers-draft/non-trip/employee";
export const getVoucherDraftNonTripByStatus = (trip_id: string | number, isReviewed: string) => `${GET_VOUCHER_DRAFT_NON_TRIP_BY_STATUS_URL}/${trip_id.toString()}/${isReviewed.toString()}`;


export const GET_VOUCHER_NON_TRIP_URL = "/vouchers/non-trip/employee";
export const getVoucherNonTrip = (employee_id: string | number) => `${GET_VOUCHER_NON_TRIP_URL}/${employee_id.toString()}`;

export const GET_VOUCHER_BY_TRIP_URL = "/vouchers/trip";
export const getVoucherByTrip = (trip_id: string | number) => `${GET_VOUCHER_BY_TRIP_URL}/${trip_id.toString()}`;

export const GET_VOUCHER_NON_TRIP_BY_STATUS_URL = "/vouchers/non-trip/employee";
export const getVoucherNonTripByStatus = (employee_id: string | number, expenseStatus: string) => `${GET_VOUCHER_NON_TRIP_BY_STATUS_URL}/${employee_id.toString()}/${expenseStatus.toString()}`;

export const GET_EXPENSE_TYPE_URL = "/vouchers/expense-types";

export const POST_ELIGIBILITY_CHECK_URL = "/rules/check-eligibility"

export const POST_ELIGIBILITY_CHECK_APPROVER_URL = "/rules/check-eligibility-approver"

export const GET_MENU_BY_ROLE = "/menus/role";
export const getMenuesByRole = (role_id: string | number) => `${GET_MENU_BY_ROLE}/${role_id.toString()}`;

export const GET_ROLE_URL = "/roles";

export const GET_YEARLY_EXPENSE_URL = "/dashboard/yearly-expenses";

export const getYearlyExpenseList = (employee_id: string | number, selectedYear: string | number) =>
  `${GET_YEARLY_EXPENSE_URL}/${employee_id.toString()}/${selectedYear.toString()}`;

export const POST_TRIP_SUMMARY_URL = "/dashboard/trip-summary";

export const POST_VOUCHER_SUMMARY_URL = "/dashboard/voucher-summary";

export const GET_VOUCHER_BY_ID_URL = "vouchers/get";
export const getVouchersByID = (voucher_id: string | number) => `${GET_VOUCHER_BY_ID_URL}/${voucher_id.toString()}`;

export const POST_VOUCHER_LIST_BY_URL = "vouchers/get/allvouchers";

export const GET_DUPLICATE_VOUCHER_BY_ID_URL = "vouchers/getDuplicate";
export const getDuplicateVouchersByID = (voucher_id: string | number) => `${GET_DUPLICATE_VOUCHER_BY_ID_URL}/${voucher_id.toString()}`;

export const GET_PENDING_TRIP_URL = "/workflow/pending-voucher/trip";

export const GET_PENDING_NON_TRIP_URL = "/workflow/pending-voucher/nontrip";

export const GET_SUBORDINATE_URL = "/employWorkflowRole/empId";
export const getSubordinate = (employee_id: string | number) => `${GET_SUBORDINATE_URL}/${employee_id.toString()}`;

export const POST_APPROVER_PENDING_URL = "/workflow/pending-voucher/assigned-filter";
export const POST_WORKFLOW_ACTION_URL = "/workflow/workflow-action";

export const POST_SUBMITTED_REPORT_URL = "/reports/get-vouchers-by-employee";
export const POST_APPROVER_REPORT_URL = "/reports/consolidated";

export const POST_SUBMITTED_VOUCHER_REPORT_URL = "/reports/get-vouchers-by-employee-report";

export const POST_QUERY_REPORT_URL = "/workflow/query-by-employee";
export const POST_QUERY_APPROVER_URL = "/workflow/query-by-employee-approver-version";


export const POST_DASHBOARD_APPROVER_SUMMARY_URL = "/dashboard/approver-summary";

export const POST_QUERY_BY_APPROVER_URL = "/workflow/query-by-task";

export const GET_SUBMITTED_VOUCHER_DETAILS_URL = "/vouchers/get";
export const getVoucherDetailsData = (id: string | number) => `${GET_SUBMITTED_VOUCHER_DETAILS_URL}/${id.toString()}`;


export const GET_ALL_EMPLOYEES_URL = "/employee/allemployees";

export const GET_ALL_DELEGATION_LIST_URL = "/approval-delegation/get-alldelegations"
export const getAllDelegationData = (id: string | number) => `${GET_ALL_DELEGATION_LIST_URL}/${id.toString()}`;

export const POST_DELEGATION_SAVE_URL = "/approval-delegation/save"

export const POST_DELEGATION_DELETE_URL = "/approval-delegation/delete-delegation-by-id"

export const POST_RESUBMIT_VOUCHER_URL = "/vouchers/resubmit";

export const POST_RESUBMIT_DELETE_VOUCHER_URL = "/vouchers/recallsubmit";
export const GET_ALL_DEPARTMENTS_URL = "/employee/alldepartments";


export const GET_VOUCHER_REPORT_URL = "/reports/voucher-report";
export const POST_FILTERED_VOUCHER_REPORT_URL = "/reports/filtered-vouchers";
export const POST_FILTERED_OVERALL_REPORT_URL = "/reports/department-vouchers";

export const POST_QUESRIES_BY_TASK_ID_URL = "/workflow/query-by-task-and-original"

export const POST_WORKFLOW_ACTION_HOTEL_URL = "/workflow/workflow-action/hotel"

export const POST_WORKFLOW_ACTION_REVOKE_QUERY_URL = "/workflow/workflow-action/revoke-query"

export const POST_MARK_AS_READ_NOTIFICATION = "/api/notifications/mark-as-read";

export const POST_MARK_AS_ALL_READ_NOTIFICATION = "/api/notifications/mark-as-read-all";

export const POST_ELIGIBILITY_PER_DM_AMOUNT_URL = "/eligibility/get-perdm-amount";

export const POST_WORKFLOW_PER_DM_URL = "/workflow/workflow-action/per-dm";

export const POST_APPROVER_PREVIOUS_URL = "/workflow/resend-query-previous-level";

export const POST_APPROVER_REVOKE_URL = "/workflow/revoke-query-previous-level";

export const GET_RULE_URL = "/eligibility/fetch-rules"

export const GET_RULE_VALUES = "/eligibility-factors/values"

export const POST_CREATE_RULES = "/eligibility/create-rules"

export const POST_REGISTRATION_REQUEST_URL = "/clients/save";

export const POST_PENDING_REGISTRATION_REQUEST_URL = "/registration/getdata";

export const POST_CREATE_EMPLOYEE_REQUEST_URL = "/registration/get-create-employee-data";

export const POST_ADMIN_CREATE_EMPLOYEE_REQUEST_URL = "/admin/create";

export const POST_APPROVE_REGISTRATION_REQUEST_URL = "/clients/update-client-code";

export const POST_CHECK_CLIENTCODE_URL = "/clients/check-client-code";

export const GET_GRADE_DESIGNATION_OPTIONS = "/grade-designations/fetch"

export const GET_ALL_EMPLOYEE_DETAILS = "/employee/fetchAll"

export const POST_EMPLOYEE_CREATE = "/employee/create"
export const POST_BULK_UPLOAD = "/employee/upload-excel"
export const DOWNLOAD_EMPLOYEE_TEMPLATE = "/employee/download-employee-excel";
export const POST_ELIGIBILITY_BULK_UPLOAD = "/eligibility/upload-excel"
export const DOWNLOAD_ELIGIBILITY_TEMPLATE = "/eligibility/download-eligibility-rule-excel";
export const FETCH_ALL_WORKFLOW = "/workflow/fetchAll/packages"

export const FETCH_WORKFLOW_STEP_BY_ID = "/workflow/steps/by-workflow"

export const POST_EMPLOYEE_DESIGNATION = "/employee/by-designations"

export const GET_ESCALATED_EMPLOYEES = "/employee/by-escalation-designations"

export const UPDATE_EMPLOYEE = "/employee/update"

export const DELETE_EMPLOYEE = "/employee/delete"

export const GET_ALL_ROLES = "/designations/fetchAll"

export const POST_CREATE_WORKFLOW = "/workflow/create"

export const POST_DELETE_WPRKFLOW = "/workflow/delete"

export const POST_UPDATE_WORKFLOW = "/workflow/update"

export const GET_ALL_WORKFLOW = "/workflow/fetchAll"
export const GET_ALL_WORKFLOW_NAME = "/workflow/fetchAll/packages"

export const GET_WORKFLOW_STEP = "/workflow/grade";
export const getWorkflowSteps = (id: string | number) => `${GET_WORKFLOW_STEP}/${id.toString()}`;

export const GET_TRIAL_NOT_STARTED_URL = "/clients/trial-not-started";

export const POST_SEND_TRIAL_MAIL_URL =
  "/trial/send-trial-employee-mail";


export const POST_TENANT_LOGIN_DURATION_URL = "/reports/get-tenant-login-duration";

export const GET_TRIAL_CONFIG_DEFAULTS_URL = "/trial/config/defaults";

export const GET_EXTENSION_TRIAL_CONFIG_DEFAULTS_URL = "/trial/extension/config/defaults";

export const POST_UPDATE_TRIAL_CONFIG_URL = "/trial/update-trial-config";


export const GET_VOUCHER_COUNT_URL = "/dashboard/voucher-count";


export const POST_STOP_TRIAL_URL = "/trial/stop-trial";

export const POST_SUSPEND_TRIAL_URL = "/trial/suspend-trial";

export const POST_REVOKE_TRIAL_SUSPENSION_URL = "/trial/revoke-trial-suspension";

export const EXTEND_TRIAL_URL = "/trial/extend-trial";

export const POST_EXTENSION_HISTORY_URL = "/trial/extension/history";

export const UPDATE_EXTENSION_URL = "/trial/extension/update";
