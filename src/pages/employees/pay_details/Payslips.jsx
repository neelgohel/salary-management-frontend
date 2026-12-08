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
import { EyeRegular } from '@fluentui/react-icons'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from 'Hooks/useServerPaginatedList.js'
import CreatePayslipModal from './CreatePayslipModal.jsx'
import PayslipDetailsDialog from './PayslipDetailsDialog.jsx'

export default function Payslips({
  employeeId,
  employee,
  currency,
  isFullAdmin = false,
}) {
  const [selectedPayslip, setSelectedPayslip] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const { showToast } = useToastService()
  const {
    records: payslips,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error,
    reload,
  } = useServerPaginatedList({
    url: Routes.employees.payslips(encodeURIComponent(employeeId)),
    pageSize: PAGE_SIZE,
  })

  useEffect(() => {
    setCurrentPage(1)
  }, [employeeId, setCurrentPage])

  const firstRecord = payslips.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0
  const lastRecord = firstRecord
    ? firstRecord + payslips.length - 1
    : 0

  const changePage = page => {
    if (page < 1 || (pageCount !== null && page > pageCount)) return
    setCurrentPage(page)
  }

  const createPayslip = async payslipData => {
    try {
      await Api.post(
        Routes.employees.payslips(encodeURIComponent(employeeId)),
        payslipData,
      )
      setIsCreateModalOpen(false)
      reload()
      showToast('Payslip created.', 'success')
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  return (
    <AccordionItem value="payslips">
      <AccordionHeader>Payslips</AccordionHeader>
      <AccordionPanel>
        {isFullAdmin && (
          <div className="payslips__toolbar">
            <Button onClick={() => setIsCreateModalOpen(true)}>
              Create Payslip
            </Button>
          </div>
        )}
        {isLoading ? (
          <div className="pay-details__status">
            <Spinner label="Loading payslips..." />
          </div>
        ) : error ? (
          <div className="pay-details__status" role="alert">
            <Text>{error}</Text>
            <Button onClick={reload}>Retry</Button>
          </div>
        ) : (
          <>
            <div className="pay-details__table-wrap">
              <Table aria-label="Payslips">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>From Date</TableHeaderCell>
                    <TableHeaderCell>To Date</TableHeaderCell>
                    <TableHeaderCell>No. of LOP Days</TableHeaderCell>
                    <TableHeaderCell>Actions</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payslips.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4}>No payslips available.</TableCell>
                    </TableRow>
                  ) : (
                    payslips.map((payslip, index) => (
                      <TableRow key={payslip.id ?? `${payslip.from_date}-${index}`}>
                        <TableCell>{payslip.from_date || '-'}</TableCell>
                        <TableCell>{payslip.to_date || '-'}</TableCell>
                        <TableCell>
                          {payslip.no_of_lop_days ?? payslip.lop_days ?? '-'}
                        </TableCell>
                        <TableCell>
                          <Button
                            appearance="subtle"
                            aria-label={`View payslip from ${payslip.from_date || 'date unavailable'}`}
                            icon={<EyeRegular />}
                            onClick={() => setSelectedPayslip(payslip)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <footer className="pay-details__pagination">
              <Text>
                Showing {firstRecord}-{lastRecord}
                {totalCount === null
                  ? ' payslips'
                  : ` of ${totalCount} payslips`}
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
        {selectedPayslip && (
          <PayslipDetailsDialog
            employeeId={employeeId}
            employee={employee}
            payslip={selectedPayslip}
            onClose={() => setSelectedPayslip(null)}
            currency={currency}
          />
        )}
        {isCreateModalOpen && (
          <CreatePayslipModal
            onSubmit={createPayslip}
            onClose={() => setIsCreateModalOpen(false)}
          />
        )}
      </AccordionPanel>
    </AccordionItem>
  )
}
