import { useEffect, useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from '@fluentui/react-components'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { getApiErrorMessage } from '../../../hooks/useServerPaginatedList.js'
import formatCurrency from 'Services/formatCurrency'

function getLineItems(response) {
  const lineItems = Array.isArray(response) ? response : response?.data
  if (!Array.isArray(lineItems)) {
    throw new Error('The payslip line items response must be an array.')
  }

  return lineItems
}

export default function PayslipDetailsDialog({
  employeeId,
  payslip,
  onClose,
  currency
}) {
  const [lineItems, setLineItems] = useState([])
  const [netPayable, setNetPayable] = useState(0)
  const [areLineItemsLoading, setAreLineItemsLoading] = useState(true)
  const [lineItemsError, setLineItemsError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true
    const controller = new AbortController()

    async function loadLineItems() {
      setAreLineItemsLoading(true)
      setLineItemsError('')

      try {
        const response = await Api.get(
          Routes.employees.payslipLineItems(
            encodeURIComponent(employeeId),
            encodeURIComponent(payslip.id),
          ),
          { signal: controller.signal },
        )
        const records = getLineItems(response)

        if (isCurrent) {
          setLineItems(records)
          let netAmount = 0
          records.forEach((i) => netAmount += i.calculatabe_amount)
          setNetPayable(netAmount)
        }
      } catch (requestError) {
        if (!isCurrent || controller.signal.aborted) return
        setLineItems([])
        setLineItemsError(getApiErrorMessage(requestError))
      } finally {
        if (isCurrent) setAreLineItemsLoading(false)
      }
    }

    loadLineItems()

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [employeeId, payslip.id, retryCount])

  return (
    <Dialog
      open
      onOpenChange={(_, data) => {
        if (!data.open) onClose()
      }}
    >
      <DialogSurface className="payslips-dialog__surface">
        <DialogBody>
          <DialogContent>
            <section aria-labelledby="payslip-period">
              <Text as="h3" id="payslip-period" weight="semibold">
                Payslip Period
              </Text>
              <dl className="payslips-dialog__employee-grid">
                <div>
                  <dt>From Date</dt>
                  <dd>{payslip.from_date || '-'}</dd>
                </div>
                <div>
                  <dt>To Date</dt>
                  <dd>{payslip.to_date || '-'}</dd>
                </div>
              </dl>
            </section>
            <section aria-labelledby="payslip-line-items">
              {areLineItemsLoading ? (
                <div className="pay-details__status">
                  <Spinner label="Loading payslip line items..." />
                </div>
              ) : lineItemsError ? (
                <div className="pay-details__status" role="alert">
                  <Text>{lineItemsError}</Text>
                  <Button onClick={() => setRetryCount(count => count + 1)}>
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="pay-details__table-wrap">
                  <Table aria-label="Payslip line items">
                    <TableHeader>
                      <TableRow>
                        <TableHeaderCell>Description</TableHeaderCell>
                        <TableHeaderCell>Amount</TableHeaderCell>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lineItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={2}>
                            No payslip line items available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        lineItems.map((item, index) => {
                          return (
                          <TableRow key={item.id ?? `${item.description}-${index}`}>
                            <TableCell>{item.line_item.name || '-'}</TableCell>
                            <TableCell>
                              {formatCurrency(
                                item.calculatabe_amount,
                                item.currency ?? currency,
                              )}
                            </TableCell>
                          </TableRow>
                        )})
                      )}
                      <TableRow key='netPayable'>
                        <TableCell>Net Payable</TableCell>
                        <TableCell>
                          {formatCurrency(
                            netPayable,
                            lineItems[0]?.currency ?? currency,
                          )}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}
            </section>
          </DialogContent>
          <DialogActions>
            <Button disabled>Download Payslip</Button>
            <Button appearance="primary" onClick={onClose}>
              Close
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  )
}
