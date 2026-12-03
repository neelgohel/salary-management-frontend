import { useState } from 'react'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import {
  Button,
  Field,
  Input,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from '@fluentui/react-components'
import { EditRegular } from '@fluentui/react-icons'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from '../../hooks/useServerPaginatedList.js'
import DepartmentModal from './departmentModal.jsx'
import '../ReferenceList.css'

export default function DepartmentList() {
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalDepartment, setModalDepartment] = useState(null)
  const { showToast } = useToastService()
  const {
    records: departments,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error,
    reload,
  } = useServerPaginatedList({
    url: Routes.departments.base,
    filters: { search },
    pageSize: PAGE_SIZE,
    onError: showToast,
  })

  const clearModal = () => {
    setModalDepartment(null)
    setIsModalOpen(false)
  }

  const updateDepartment = async (departmentId, updatedData) => {
    try {
      await Api.put(`${Routes.departments.base}/${departmentId}`, updatedData)
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const addDepartment = async newDepartmentData => {
    try {
      await Api.post(Routes.departments.base, newDepartmentData)
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const openModal = (department = null) => {
    setModalDepartment(department)
    setIsModalOpen(true)
  }

  const updateSearch = value => {
    setSearch(value)
    setCurrentPage(1)
  }

  const changePage = page => {
    if (page < 1 || (pageCount !== null && page > pageCount)) return
    setCurrentPage(page)
  }

  const firstDepartment = departments.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0
  const lastDepartment = departments.length
    ? firstDepartment + departments.length - 1
    : 0

  return (
    <section className="reference-list">
      <header className="reference-list__header">
        <h1>Departments</h1>
        <Button onClick={() => openModal()}>Add Department</Button>
      </header>
      <div className="reference-list__filters">
        <Field label="Search departments">
          <Input
            type="search"
            value={search}
            onChange={(_, data) => updateSearch(data.value)}
            placeholder="Search departments..."
          />
        </Field>
      </div>
      {isLoading ? (
        <div className="reference-list__status" role="status">
          <Spinner label="Loading departments..." />
        </div>
      ) : error ? (
        <div className="reference-list__status" role="alert">
          <Text>{error}</Text>
          <Button onClick={reload}>Retry</Button>
        </div>
      ) : (
        <>
          <div className="reference-list__table-wrap">
            <Table aria-label="Departments">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>ID</TableHeaderCell>
                  <TableHeaderCell>Name</TableHeaderCell>
                  <TableHeaderCell>Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3}>
                      No departments match the current search.
                    </TableCell>
                  </TableRow>
                ) : (
                  departments.map(department => (
                    <TableRow key={department.id}>
                      <TableCell>{department.id}</TableCell>
                      <TableCell>{department.name}</TableCell>
                      <TableCell>
                        <Button
                          aria-label={`Edit ${department.name}`}
                          appearance="subtle"
                          onClick={() => openModal(department)}
                          icon={<EditRegular />}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <footer className="reference-list__pagination">
            <Text>
              Showing {firstDepartment}-{lastDepartment}
              {totalCount === null
                ? ' departments'
                : ` of ${totalCount} departments`}
            </Text>
            <div className="reference-list__pagination-actions">
              <Button
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}
              >
                Previous
              </Button>
              <Text>
                Page {currentPage}
                {pageCount === null ? '' : ` of ${Math.max(pageCount, 1)}`}
              </Text>
              <Button
                disabled={!hasNextPage}
                onClick={() => changePage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </footer>
        </>
      )}
      {isModalOpen && (
        <DepartmentModal
          isOpen
          onSubmit={departmentData =>
            modalDepartment
              ? updateDepartment(modalDepartment.id, departmentData)
              : addDepartment(departmentData)
          }
          department={modalDepartment}
          onClose={clearModal}
        />
      )}
    </section>
  )
}
