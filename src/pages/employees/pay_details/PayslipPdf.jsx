import { useState } from 'react'
import { Button, Text } from '@fluentui/react-components'
import {
  Document,
  Font,
  Page,
  pdf,
  StyleSheet,
  Text as PdfText,
  View,
} from '@react-pdf/renderer'
import formatCurrency from 'Services/formatCurrency'
import RobotoFont from '/src/fonts/roboto.ttf'

Font.register({
  family: 'Roboto',
  src: RobotoFont
})

const pdfStyles = StyleSheet.create({
  page: {
    padding: 36,
    color: '#242424',
    fontFamily: 'Roboto',
    fontSize: 10,
  },
  brand: {
    alignSelf: 'flex-start',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  detailLabel: {
    fontWeight: 'bold',
    width: 130,
  },
  tableHeader: {
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    fontWeight: 'bold',
    padding: 8,
  },
  tableRow: {
    borderBottomColor: '#d1d1d1',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 8,
  },
  description: {
    flex: 1,
  },
  amount: {
    textAlign: 'right',
    width: 120,
  },
  netPayable: {
    borderTopColor: '#242424',
    borderTopWidth: 1,
    flexDirection: 'row',
    fontSize: 12,
    fontWeight: 'bold',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
  },
})

function getEmployeeName(employee) {
  const name = employee?.name ?? employee?.full_name
  if (typeof name === 'string' && name.trim()) return name.trim()

  const parts = [employee?.first_name, employee?.last_name].filter(
    value => typeof value === 'string' && value.trim(),
  )
  return parts.join(' ') || '-'
}

function getEmployeeCountry(employee) {
  const country = employee?.country
  if (typeof country === 'string' && country.trim()) return country.trim()
  return country?.name || '-'
}

function getCurrentDesignation(employee) {
  const designation = employee?.current_designation
  if (typeof designation === 'string' && designation.trim()) {
    return designation.trim()
  }

  return (
    designation?.title ||
    designation?.name ||
    employee?.current_designation_title ||
    employee?.current_designation_name ||
    '-'
  )
}

function PayslipPdfDocument({
  employee,
  payslip,
  lineItems,
  netPayable,
  currency,
}) {
  const employeeDetails = [
    ['Name', getEmployeeName(employee)],
    ['Employee Code', employee?.employee_code || employee?.code || '-'],
    ['Email', employee?.email || '-'],
    ['Joining Date', employee?.joining_date || employee?.date_of_joining || '-'],
    ['Country', getEmployeeCountry(employee)],
    ['Current Designation', getCurrentDesignation(employee)],
  ]

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <PdfText style={pdfStyles.brand}>SM</PdfText>
        <View style={pdfStyles.section}>
          <PdfText style={pdfStyles.sectionTitle}>Employee Details</PdfText>
          {employeeDetails.map(([label, value]) => (
            <View key={label} style={pdfStyles.detailRow}>
              <PdfText style={pdfStyles.detailLabel}>{label}</PdfText>
              <PdfText>{value}</PdfText>
            </View>
          ))}
        </View>
        <View style={pdfStyles.section}>
          <PdfText style={pdfStyles.sectionTitle}>Payslip Period</PdfText>
          <View style={pdfStyles.detailRow}>
            <PdfText style={pdfStyles.detailLabel}>From Date</PdfText>
            <PdfText>{payslip.from_date || '-'}</PdfText>
          </View>
          <View style={pdfStyles.detailRow}>
            <PdfText style={pdfStyles.detailLabel}>To Date</PdfText>
            <PdfText>{payslip.to_date || '-'}</PdfText>
          </View>
          <View style={pdfStyles.detailRow}>
            <PdfText style={pdfStyles.detailLabel}>LOP Days</PdfText>
            <PdfText>{payslip.lop_days || '-'}</PdfText>
          </View>
        </View>
        <View>
          <PdfText style={pdfStyles.sectionTitle}>Payslip Line Items</PdfText>
          <View style={pdfStyles.tableHeader}>
            <PdfText style={pdfStyles.description}>Description</PdfText>
            <PdfText style={pdfStyles.amount}>Amount</PdfText>
          </View>
          {lineItems.length === 0 ? (
            <View style={pdfStyles.tableRow}>
              <PdfText>No payslip line items available.</PdfText>
            </View>
          ) : (
            lineItems.map((item, index) => (
              <View
                key={item.id ?? `${item.description}-${index}`}
                style={pdfStyles.tableRow}
              >
                <PdfText style={pdfStyles.description}>
                  {item.line_item?.name || '-'}
                </PdfText>
                <PdfText style={pdfStyles.amount}>
                  {formatCurrency(
                    item.calculatabe_amount,
                    item.currency ?? currency,
                  )}
                </PdfText>
              </View>
            ))
          )}
          <View style={pdfStyles.netPayable}>
            <PdfText>Net Payable</PdfText>
            <PdfText>
              {formatCurrency(netPayable, lineItems[0]?.currency ?? currency)}
            </PdfText>
          </View>
        </View>
      </Page>
    </Document>
  )
}

export default function PayslipPdfDownloadButton({
  employeeId,
  employee,
  payslip,
  lineItems,
  netPayable,
  currency,
  disabled,
}) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  async function handleDownload() {
    setIsDownloading(true)
    setDownloadError('')

    try {
      const blob = await pdf(
        <PayslipPdfDocument
          employee={employee}
          payslip={payslip}
          lineItems={lineItems}
          netPayable={netPayable}
          currency={currency}
        />,
      ).toBlob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const filename = ['payslip', employeeId, payslip.from_date, payslip.to_date]
        .filter(Boolean)
        .join('-')
        .replace(/[^a-zA-Z0-9._-]/g, '-')

      link.href = objectUrl
      link.download = `${filename || 'payslip'}.pdf`
      link.style.display = 'none'
      try {
        document.body.appendChild(link)
        link.click()
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      }
    } catch (generationError) {
      setDownloadError(
        generationError?.message || 'Unable to generate the payslip PDF.',
      )
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <>
      {downloadError && <Text role="alert">{downloadError}</Text>}
      <Button
        disabled={disabled || isDownloading}
        onClick={handleDownload}
      >
        {isDownloading ? 'Preparing PDF...' : 'Download Payslip'}
      </Button>
    </>
  )
}
