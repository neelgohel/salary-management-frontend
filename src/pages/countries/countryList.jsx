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
import CountryModal from './countryModal.jsx'

export default function CountryList() {
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalCountry, setModalCountry] = useState(null)
  const [modalAction, setModalAction] = useState('add')
  const { showToast } = useToastService()
  const {
    records: countries,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error,
    reload,
  } = useServerPaginatedList({
    url: Routes.countries.base,
    filters: { search },
    pageSize: PAGE_SIZE,
    onError: showToast,
  })

  const clearModal = () => {
    setModalCountry(null)
    setModalAction('add')
    setIsModalOpen(false)
  }

  const updateCountry = async (countryId, updatedData) => {
    try {
      await Api.put(`${Routes.countries.base}/${countryId}`, updatedData)
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const addCountry = async newCountryData => {
    try {
      await Api.post(Routes.countries.base, newCountryData)
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const openModal = (action, country = null) => {
    setModalAction(action)
    setModalCountry(country)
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

  const firstCountry = countries.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0
  const lastCountry = countries.length
    ? firstCountry + countries.length - 1
    : 0

  return (
    <>
      <h1>Countries</h1>
      <Button onClick={() => openModal('add')}>Add Country</Button>
      <Field label="Search countries">
        <Input
          type="search"
          value={search}
          onChange={(_, data) => updateSearch(data.value)}
          placeholder="Search countries..."
        />
      </Field>
      {isLoading ? (
        <div role="status">
          <Spinner label="Loading countries..." />
        </div>
      ) : error ? (
        <div role="alert">
          <Text>{error}</Text>
          <Button onClick={reload}>Retry</Button>
        </div>
      ) : (
        <>
          <Table aria-label="Countries">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {countries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    No countries match the current search.
                  </TableCell>
                </TableRow>
              ) : (
                countries.map(country => (
                  <TableRow key={country.id}>
                    <TableCell>{country.id}</TableCell>
                    <TableCell>{country.name}</TableCell>
                    <TableCell>
                      <Button
                        aria-label={`Edit ${country.name}`}
                        appearance="subtle"
                        onClick={() => openModal('edit', country)}
                        icon={<EditRegular />}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <footer>
            <Text>
              Showing {firstCountry}-{lastCountry}
              {totalCount === null
                ? ' countries'
                : ` of ${totalCount} countries`}
            </Text>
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
          </footer>
        </>
      )}
      <CountryModal
        isOpen={isModalOpen}
        onSubmit={countryData =>
          modalAction === 'add'
            ? addCountry(countryData)
            : updateCountry(modalCountry.id, countryData)
        }
        country={modalCountry}
        onClose={clearModal}
      />
    </>
  )
}
