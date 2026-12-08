export function getCurrentEmployeeRecord(currentEmployee) {
  const employee =
    currentEmployee?.employee ??
    currentEmployee?.data?.employee ??
    currentEmployee?.data ??
    currentEmployee

  return employee && typeof employee === 'object' && !Array.isArray(employee)
    ? employee
    : null
}

export function getCurrentEmployeeName(currentEmployee) {
  const employee = getCurrentEmployeeRecord(currentEmployee)
  const fullName = [employee?.first_name, employee?.last_name]
    .filter(value => typeof value === 'string' && value.trim())
    .join(' ')
  const name =
    employee?.username ||
    employee?.name ||
    employee?.full_name ||
    fullName ||
    employee?.email

  return typeof name === 'string' && name.trim() ? name.trim() : null
}
