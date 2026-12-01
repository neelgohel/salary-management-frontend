import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from 'Layouts/AppLayout.jsx'
import LoginPage from 'Pages/Login/LoginPage.jsx'
import NotFoundPage from 'Pages/NotFound/NotFoundPage.jsx'
import CountryList from 'Pages/countries/countryList.jsx'
import DepartmentList from 'Pages/departments/departmentList.jsx'
import DesignationList from 'Pages/designations/designationList.jsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/countries" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <AppLayout />,
    children: [
      { path: 'countries', element: <CountryList /> },
      { path: 'departments', element: <DepartmentList /> },
      { path: 'designations', element: <DesignationList /> },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
