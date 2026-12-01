const Routes = {
  employeeSignIn: '/employees/sign_in',
  employeeSignOut: '/employees/sign_out',
  countries: {
    base: '/countries',
    member: '/countries/:countryId',
  },
  departments: {
    base: '/departments',
    member: '/departments/:departmentId',
  },
  designations: {
    base: '/designations',
    member: '/designations/:designationId',
  },
}

export default Routes
