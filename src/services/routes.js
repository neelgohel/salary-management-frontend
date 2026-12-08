const Routes = {
  employeeSignIn: '/employees/sign_in',
  employeeSignOut: '/employees/sign_out',
  employeeCurrent: '/employees/current',
  employeePassword: '/employees/password',
  employeeInvitation: '/employees/invitation',
  employees: {
    base: '/employees',
    member: employeeId => `/employees/${employeeId}`,
    designationHistory: employeeId =>
      `/employees/${employeeId}/employee_designations`,
    employeeDesignationMember: (employeeId, employeeDesignationId) =>
      `/employees/${employeeId}/employee_designations/${employeeDesignationId}`,
    payslips: employeeId => `/employees/${employeeId}/payslips`,
    payslipLineItems: (employeeId, payslipId) =>
      `/employees/${employeeId}/payslips/${payslipId}/payslip_line_items`,
  },
  countries: {
    base: '/countries',
    member: countryId => `/countries/${countryId}`,
    payComponents: countryId =>
      `/countries/${countryId}/pay_components`,
    payDeductions: countryId =>
      `/countries/${countryId}/pay_deductions`,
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
