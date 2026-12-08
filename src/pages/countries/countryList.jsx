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
import { EditRegular, EyeRegular } from '@fluentui/react-icons'
import { useNavigate } from 'react-router'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from 'Hooks/useServerPaginatedList.js'
import CountryModal from './countryModal.jsx'
import '../ReferenceList.css'

export default function CountryList() {
  const navigate = useNavigate()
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
    <section className="reference-list">
      <header className="reference-list__header">
        <h1>Countries</h1>
        <Button onClick={() => openModal('add')}>Add Country</Button>
      </header>
      <div className="reference-list__filters">
        <Field label="Search countries">
          <Input
            type="search"
            value={search}
            onChange={(_, data) => updateSearch(data.value)}
            placeholder="Search countries..."
          />
        </Field>
      </div>
      {isLoading ? (
        <div className="reference-list__status" role="status">
          <Spinner label="Loading countries..." />
        </div>
      ) : error ? (
        <div className="reference-list__status" role="alert">
          <Text>{error}</Text>
          <Button onClick={reload}>Retry</Button>
        </div>
      ) : (
        <>
          <div className="reference-list__table-wrap">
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
                        <div className="reference-list__actions">
                          <Button
                            aria-label={`View components for ${country.name}`}
                            title="View components"
                            appearance="subtle"
                            onClick={() =>
                              navigate(
                                `/countries/${encodeURIComponent(country.id)}/components`,
                              )
                            }
                            icon={<EyeRegular />}
                            disabled={country.id == null}
                          />
                          <Button
                            aria-label={`Edit ${country.name}`}
                            appearance="subtle"
                            onClick={() => openModal('edit', country)}
                            icon={<EditRegular />}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <footer className="reference-list__pagination">
            <Text>
              Showing {firstCountry}-{lastCountry}
              {totalCount === null
                ? ' countries'
                : ` of ${totalCount} countries`}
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
    </section>
  )
}