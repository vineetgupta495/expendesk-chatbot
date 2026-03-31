import { createBrowserRouter } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

import LandingPage from "../pages/Landing";
import LoginScreen from "../pages/Auth/Login";
import RegisterScreen from "../pages/Register";
import Dashboard from "../pages/Dashboard/index";
import ExpenseList from "../pages/Expense/ExpensesList/ExpenseListView";

import SingleExpense from "../pages/Expense/SingleExpense";
import ExpenseHistory from "../pages/Expense/History";
import ExpenseReport from "../pages/Reports/ExpenseReport";
import ProtectedRoute from "../components/ProtectedRoute";
import EditUpdateTripData from "../pages/Expense/TripExpense/EditUpdateInvData";
import UploadInvoice from "../pages/Expense/TripExpense/UploadInvoiceSection";
import ApproveRejectListNew from "../pages/Approver/Approve-RejectPage";
import ApproverExpenseReports from "../pages/Approver/Reports";

import ApproveRerDashboard from "../pages/Approver/Dashboard";
import ExpenseReports from "../pages/Expense/Reports";
import ApprovalDelegation from "../pages/Approver/Approvel_Delegation";
import VoucherReport from "../pages/Accounts_new/VoucherwiseReport/VoucherReport";
import DepartmentReport from "../pages/Accounts_new/DepartmentWiseReport/DepartmentReport";
import PendingListNewDev from "../pages/Approver/Pending_page";
import DraftExpense from "../pages/DraftExpenses";
import UnderConstruction from "../pages/UnderConstruction";
import EligibilityPolicy from "../pages/Admin/EligibilityPolicy";
import PendingRegistrationRequest from "../pages/SuperAdmin/PendingRegistrationRequest";
import EmployeeCreation from "../pages/Admin/EmployeeCreation";
import CreateEmployee from "../pages/SuperAdmin/CreateEmployee";
import WorkflowCreation from "../pages/Admin/WorkFlowCreation";
import CityList from "../pages/Admin/cityList/index";
import TierList from "../pages/Admin/cityList/TierList";
import TrialTenantList from "../pages/SuperAdmin/TrailClient/TrialTenantList";
import TenantLoginDurationList from "../pages/SuperAdmin/AdminloginDuration/TenantLoginDurationList";
import BulkEmployeeWorkflowCreation from "../pages/Admin/BulkEmployeeWorkflowCreation";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/auth",
    children: [
      {
        path: "login",
        element: <LoginScreen />,
      },
    ],
  },
  {
    path: "/register",
    element: <RegisterScreen />,
  },
  {
    path: "/trial-request",
    element: <RegisterScreen mode="trial" />,
  },
  {
    path: "/dashboard",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        element: (
          <ProtectedRoute>
            {" "}
            <Dashboard />{" "}
          </ProtectedRoute>
        ),
      },
      {
        path: "expense",
        children: [
          {
            path: "progress",
            element: <UploadInvoice />,
          },
          {
            path: "drafts",
            element: <DraftExpense />,
          },
          {
            path: "expense-list",
            element: <ExpenseList />,
          },
          {
            path: "dataview",
            element: <EditUpdateTripData />,
          },
          {
            path: "single-expense",
            element: <SingleExpense />,
          },
          {
            path: "expense-history",
            element: <ExpenseHistory />,
          },
          {
            path: "reports",
            element: <ExpenseReports />,
          },
        ],
      },
      {
        path: "reports",
        children: [
          {
            path: "expense-report",
            element: <ExpenseReport />,
          },
        ],
      },
    ],
  },
  {
    path: "/Approverdashboard",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        element: (
          <ProtectedRoute>
            {" "}
            <ApproveRerDashboard />{" "}
          </ProtectedRoute>
        ),
      },
      {
        path: "approver",
        children: [
          {
            path: "pending-list",
            element: <PendingListNewDev />,
          },
          {
            path: "approve-reject-list",
            element: <ApproveRejectListNew />,
          },
          {
            path: "approverDelegation",
            element: <ApprovalDelegation />,
          },
          {
            path: "report",
            element: <ApproverExpenseReports />,
          },
        ],
      },
    ],
  },

  {
    path: "/Accounts",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        element: (
          <ProtectedRoute>
            {" "}
            <ApproveRerDashboard />{" "}
          </ProtectedRoute>
        ),
      },
      {
        path: "expense",
        children: [
          {
            path: "voucherwisereports",
            element: <VoucherReport />,
          },
        ],
      },
      {
        path: "expense",
        children: [
          {
            path: "overallreports",
            element: <DepartmentReport />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <UnderConstruction />,
  },

  {
    path: "/Admin",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        element: (
          <ProtectedRoute>
            {" "}
            <ApproveRerDashboard />{" "}
          </ProtectedRoute>
        ),
      },
      {
        path: "",
        children: [
          {
            path: "eligibilityPolicy",
            element: <EligibilityPolicy />,
          },
          {
            path: "employeeCreation",
            element: <EmployeeCreation />,
          },
          {
            path: "workflowCreation",
            element: <WorkflowCreation />,
          },
          {
            path: "BulkEmployeeWorkflowCreation",
            element: <BulkEmployeeWorkflowCreation />,
          },
          {
            path: "cityCreation",
            element: <CityList />,
          },
          {
            path: "tierList",
            element: <TierList />,
          },
        ],
      },
    ],
  },
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        children: [
          {
            path: "pending-registrations",
            element: <PendingRegistrationRequest />,
          },
          {
            path: "create-employee",
            element: <CreateEmployee />,
          },
          {
            path: "trial-tenant-list",
            element: <TrialTenantList />
          },
          {
            path: "login-duration",
            element: <TenantLoginDurationList />
          }
        ],
      },
    ],
  },
]);
