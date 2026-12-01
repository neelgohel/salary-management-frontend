import { useState, useEffect } from 'react'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import CountryModal from './countryModal.jsx'

import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@fluentui/react-components'
import { DeleteRegular, EditRegular } from '@fluentui/react-icons'
import { useToastService } from 'Services/ToastService.jsx'

export default function CountryList() {
  const [countries, setCountries] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalCountry, setModalCountry] = useState(null)
  const [modalAction, setModalAction] = useState('add') // 'add' or 'edit'
  const { showToast } = useToastService()

  const fetchCountries = async () => {
    await Api.get(Routes.countries.base).then(response => {
      setCountries(response.data)
    })
  }

  const clearModal = () => {
    setModalCountry(null)
    setModalAction('add')
    setIsModalOpen(false)
  }

  const updateCountry = async (countryId, updatedData) => {
    await Api.put(`${Routes.countries.base}/${countryId}`, updatedData).then(() => {
      setCountries(prevCountries =>
        prevCountries.map(country =>
          country.id === countryId ? { ...country, ...updatedData } : country
        )
      )
      clearModal()
    }).catch(error => {
      showToast(error.response.data.message.join(', '), 'error')
    })
  }

  const addCountry = async (newCountryData) => {
    await Api.post(Routes.countries.base, newCountryData).then(response => {
      setCountries(prevCountries => [...prevCountries, response.data])
      clearModal()
    }).catch(error => {
      showToast(error.response.data.message.join(', '), 'error')
    })
  }

  const openModal = (action, country = null) => {
    setModalAction(action)
    setModalCountry(country)
    setIsModalOpen(true)
  }

  useEffect(() => {
    fetchCountries()
  }, [])

  return (
    <>
      <h1>Countries</h1>
      <Button onClick={() => openModal('add')}>Add Country</Button>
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
              <TableCell colSpan={3}>No countries found.</TableCell>
            </TableRow>
          ) : (
            countries.map((country) => (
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
            )
          )
        )}
        </TableBody>
      </Table>
      <CountryModal
        isOpen={isModalOpen}
        onSubmit={(countryData) => modalAction === 'add' ? addCountry(countryData) : updateCountry(modalCountry.id, countryData)}
        country={modalCountry}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}
