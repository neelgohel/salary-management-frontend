import { useEffect } from 'react'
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
import Routes from 'Services/Routes'
import formatCurrency from 'Services/formatCurrency'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
} from '../../../hooks/useServerPaginatedList.js'

export default function DesignationHistory({ employeeId }) {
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

  return (
    <AccordionItem value="designation-history">
      <AccordionHeader>Designation History</AccordionHeader>
      <AccordionPanel>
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
            <div className="pay-details__table-wrap">
              <Table aria-label="Designation history">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Designation</TableHeaderCell>
                    <TableHeaderCell>From</TableHeaderCell>
                    <TableHeaderCell>To</TableHeaderCell>
                    <TableHeaderCell>CTC</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4}>
                        No designation history available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    records.map((record, index) => (
                      <TableRow key={record.id ?? `${record.from}-${index}`}>
                        <TableCell>
                          {record.designation?.title || '-'}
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
      </AccordionPanel>
    </AccordionItem>
  )
}
