import { createBrowserRouter, Navigate } from 'react-router'
import AuthenticationLayout from 'Layouts/AuthenticationLayout.jsx'
import AdminLayout from 'Layouts/AdminLayout.jsx'
import EmployeeLayout from 'Layouts/EmployeeLayout.jsx'
import AcceptInvitationPage from 'Pages/AcceptInvitation/AcceptInvitationPage.jsx'
import ForgotPasswordPage from 'Pages/ForgotPassword/ForgotPasswordPage.jsx'
import LoginPage from 'Pages/Login/LoginPage.jsx'
import NotFoundPage from 'Pages/NotFound/NotFoundPage.jsx'
import ResetPasswordPage from 'Pages/ResetPassword/ResetPasswordPage.jsx'
import CountryList from 'Pages/countries/countryList.jsx'
import CountryComponentsPage from 'Pages/countries/CountryComponentsPage.jsx'
import DepartmentList from 'Pages/departments/departmentList.jsx'
import DesignationList from 'Pages/designations/designationList.jsx'
import EmployeeList from 'Pages/employees/EmployeeList.jsx'
import NewEmployeePage from 'Pages/employees/NewEmployeePage.jsx'
import PayDetails from 'Pages/employees/pay_details/PayDetails.jsx'


export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/countries" replace />,
  },
  {
    element: <AuthenticationLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/forgot_password', element: <ForgotPasswordPage /> },
      { path: '/reset_password', element: <ResetPasswordPage /> },
      { path: '/invitation/accept', element: <AcceptInvitationPage /> },
    ],
  },
  {
    element: <AdminLayout />,
    children: [
      { path: 'employees/new', element: <NewEmployeePage /> },
      { path: 'employees', element: <EmployeeList /> },
      {
        path: 'employees/:employeeId/pay_details',
        element: <PayDetails />,
      },
      { path: 'countries', element: <CountryList /> },
      {
        path: 'countries/:countryId/components',
        element: <CountryComponentsPage />,
      },
      { path: 'departments', element: <DepartmentList /> },
      { path: 'designations', element: <DesignationList /> },
    ],
  },
  {
    element: <EmployeeLayout />,
    children: [
      {
        path: 'me',
        element: <PayDetails isCurrentEmployee />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
