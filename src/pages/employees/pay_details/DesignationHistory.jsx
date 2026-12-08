import { useEffect, useState } from 'react'
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Button,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from '@fluentui/react-components'
import { DeleteRegular, EditRegular } from '@fluentui/react-icons'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import formatCurrency from 'Services/formatCurrency'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from 'Hooks/useServerPaginatedList.js'
import EmployeeDesignationModal from './EmployeeDesignationModal.jsx'

export default function DesignationHistory({
  employeeId,
  isFullAdmin = false,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const { showToast } = useToastService()
  const {
    records,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error,
    reload,
  } = useServerPaginatedList({
    url: Routes.employees.designationHistory(encodeURIComponent(employeeId)),
    pageSize: PAGE_SIZE,
  })

  useEffect(() => {
    setCurrentPage(1)
  }, [employeeId, setCurrentPage])

  const firstRecord = records.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0
  const lastRecord = firstRecord ? firstRecord + records.length - 1 : 0

  const changePage = page => {
    if (page < 1 || (pageCount !== null && page > pageCount)) return
    setCurrentPage(page)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedRecord(null)
  }

  const openModal = (record = null) => {
    setSelectedRecord(record)
    setIsModalOpen(true)
  }

  const saveDesignationHistory = async designationData => {
    const url = selectedRecord?.id
      ? Routes.employees.employeeDesignationMember(
          encodeURIComponent(employeeId),
          encodeURIComponent(selectedRecord.id),
        )
      : Routes.employees.designationHistory(encodeURIComponent(employeeId))

    try {
      if (selectedRecord?.id) {
        await Api.put(url, designationData)
      } else {
        await Api.post(url, designationData)
      }
      closeModal()
      reload()
      showToast(
        selectedRecord?.id
          ? 'Designation history updated.'
          : 'Designation history added.',
        'success',
      )
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const deleteDesignationHistory = async record => {
    if (!record.id) {
      showToast('Cannot delete a designation history record without an ID.', 'error')
      return
    }

    try {
      await Api.delete(
        Routes.employees.employeeDesignationMember(
          encodeURIComponent(employeeId),
          encodeURIComponent(record.id),
        ),
      )
      showToast('Designation history deleted.', 'success')
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  return (
    <AccordionItem value="designation-history">
      <AccordionHeader>Designation History</AccordionHeader>
      <AccordionPanel>
        {isFullAdmin && (
          <div className="designation-history__toolbar">
            <Button onClick={() => openModal()}>Add Designation</Button>
          </div>
        )}
        {isLoading ? (
          <div className="pay-details__status">
            <Spinner label="Loading designation history..." />
          </div>
        ) : error ? (
          <div className="pay-details__status" role="alert">
            <Text>{error}</Text>
            <Button onClick={reload}>Retry</Button>
          </div>
        ) : (
          <>
            <div className="pay-details__table-wrap designation-history__table-wrap">
              <Table aria-label="Designation history">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Designation</TableHeaderCell>
                    <TableHeaderCell>From</TableHeaderCell>
                    <TableHeaderCell>To</TableHeaderCell>
                    <TableHeaderCell>CTC</TableHeaderCell>
                    {isFullAdmin && (
                      <TableHeaderCell>Actions</TableHeaderCell>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isFullAdmin ? 5 : 4}>
                        No designation history available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    records.map((record, index) => (
                      <TableRow key={record.id ?? `${record.from}-${index}`}>
                        <TableCell>
                          {record.designation?.title ||
                            record.designation?.name ||
                            '-'}
                        </TableCell>
                        <TableCell>{record.from_date || '-'}</TableCell>
                        <TableCell>
                          {record.is_current
                            ? 'Current'
                            : record.to_date || '-'}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(record.ctc, record.currency)}
                        </TableCell>
                        {isFullAdmin && (
                          <TableCell>
                            <Button
                              appearance="subtle"
                              aria-label={`Edit ${record.designation?.title || record.designation?.name || 'designation history'}`}
                              title="Edit designation history"
                              icon={<EditRegular />}
                              onClick={() => openModal(record)}
                            />
                            <Button
                              appearance="subtle"
                              aria-label={`Delete ${record.designation?.title || record.designation?.name || 'designation history'}`}
                              title="Delete designation history"
                              icon={<DeleteRegular />}
                              onClick={() => deleteDesignationHistory(record)}
                            />
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <footer className="pay-details__pagination">
              <Text>
                Showing {firstRecord}-{lastRecord}
                {totalCount === null ? ' records' : ` of ${totalCount} records`}
              </Text>
              <div className="pay-details__pagination-actions">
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
          <EmployeeDesignationModal
            isOpen
            employeeDesignation={selectedRecord}
            onSubmit={saveDesignationHistory}
            onClose={closeModal}
          />
        )}
      </AccordionPanel>
    </AccordionItem>
  )
}
