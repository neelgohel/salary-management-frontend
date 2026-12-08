import { useEffect, useState } from 'react'
import {
  Accordion,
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
import { useParams } from 'react-router'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { getApiErrorMessage } from 'Hooks/useServerPaginatedList.js'
import { useToastService } from 'Services/ToastService.jsx'
import './CountryComponents.css'

function getRecordArray(response, keys) {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.data)) return response.data

  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key]
  }

  return []
}

function getValue(record, key) {
  const value = record?.[key]
  if (value === null || value === undefined || value === '') return '-'
  return String(value)
}

function ComponentTable({ label, records }) {
  return (
    <div className="country-components__table-wrap">
      <Table aria-label={label}>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Calculation Type</TableHeaderCell>
            <TableHeaderCell>Value</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>No {label.toLowerCase()} available.</TableCell>
            </TableRow>
          ) : (
            records.map((record, index) => (
              <TableRow key={record.id ?? `${getValue(record, 'name')}-${index}`}>
                <TableCell>{getValue(record, 'name')}</TableCell>
                <TableCell className='calculation-type'>
                  {getValue(
                    record,
                    'calculation_type',
                  )}
                </TableCell>
                <TableCell>{getValue(record, 'value')}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export default function CountryComponentsPage() {
  const { countryId } = useParams()
  const { showToast } = useToastService()
  const [payComponents, setPayComponents] = useState([])
  const [payDeductions, setPayDeductions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true
    const controller = new AbortController()
    const encodedCountryId = encodeURIComponent(countryId)

    async function loadComponents() {
      setIsLoading(true)
      setError('')

      try {
        const [componentsResponse, deductionsResponse] = await Promise.all([
          Api.get(Routes.countries.payComponents(encodedCountryId), {
            signal: controller.signal,
          }),
          Api.get(Routes.countries.payDeductions(encodedCountryId), {
            signal: controller.signal,
          }),
        ])

        if (!isCurrent) return

        setPayComponents(
          getRecordArray(componentsResponse, [
            'pay_components',
            'components',
          ]),
        )
        setPayDeductions(
          getRecordArray(deductionsResponse, [
            'pay_deductions',
            'deductions',
          ]),
        )
      } catch (requestError) {
        if (!isCurrent || controller.signal.aborted) return

        const message = getApiErrorMessage(requestError)
        setError(message)
        setPayComponents([])
        setPayDeductions([])
        showToast(message, 'error')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadComponents()

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [countryId, retryCount, showToast])

  return (
    <section className="country-components">
      <header className="country-components__header">
        <h1>Salary Components</h1>
      </header>

      {isLoading ? (
        <div className="country-components__status" role="status">
          <Spinner label="Loading country components..." />
        </div>
      ) : error ? (
        <div className="country-components__status" role="alert">
          <Text>{error}</Text>
          <Button onClick={() => setRetryCount(count => count + 1)}>
            Retry
          </Button>
        </div>
      ) : (
        <Accordion
          className="country-components__sections"
          collapsible
          multiple
          defaultOpenItems={['pay-components']}
        >
          <AccordionItem value="pay-components">
            <AccordionHeader>Pay Components</AccordionHeader>
            <AccordionPanel>
              <ComponentTable
                label="Pay components"
                records={payComponents}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem value="pay-deductions">
            <AccordionHeader>Pay Deductions</AccordionHeader>
            <AccordionPanel>
              <ComponentTable
                label="Pay deductions"
                records={payDeductions}
              />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
    </section>
  )
}
