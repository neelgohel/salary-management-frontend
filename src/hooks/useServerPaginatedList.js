import { useCallback, useEffect, useState } from 'react'
import Api from 'Services/Api'

export const DEFAULT_PAGE_SIZE = 10

export function getApiErrorMessage(error) {
  const message = error?.response?.data?.message
  if (Array.isArray(message)) return message.join(', ')
  if (typeof message === 'string') return message
  return error?.message || 'An unexpected error occurred.'
}

function getPage(response, requestedPage, pageSize) {
  const records = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : response?.employees

  if (!Array.isArray(records)) {
    throw new Error('The list response must contain a record array.')
  }

  const totalPages = Number(response?.meta?.total_pages)
  const totalCount = Number(response?.meta?.total_count)
  const pageCount =
    Number.isInteger(totalPages) && totalPages > 0
      ? totalPages
      : Number.isInteger(totalCount) && totalCount >= 0
        ? Math.ceil(totalCount / pageSize)
        : null

  return {
    records,
    totalCount:
      Number.isInteger(totalCount) && totalCount >= 0 ? totalCount : null,
    pageCount,
    hasNextPage:
      pageCount === null
        ? records.length === pageSize
        : requestedPage < pageCount,
  }
}

export default function useServerPaginatedList({
  url,
  filters = {},
  pageSize = DEFAULT_PAGE_SIZE,
  debounceMs = 250,
  onError,
}) {
  const filtersKey = JSON.stringify(filters)
  const [records, setRecords] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(null)
  const [pageCount, setPageCount] = useState(null)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [loadedRequestKey, setLoadedRequestKey] = useState('')
  const requestKey = JSON.stringify([
    url,
    filtersKey,
    currentPage,
    pageSize,
    retryCount,
  ])

  useEffect(() => {
    let isCurrent = true
    const controller = new AbortController()
    const params = JSON.parse(filtersKey)

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') {
        delete params[key]
      } else if (key === 'search' && typeof value === 'string') {
        params[key] = value.trim()
        if (!params[key]) delete params[key]
      }
    }

    params.page = currentPage
    params.per_page = pageSize

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await Api.get(url, {
          params,
          signal: controller.signal,
        })
        const result = getPage(response, currentPage, pageSize)

        if (!isCurrent) return
        setRecords(result.records)
        setTotalCount(result.totalCount)
        setPageCount(result.pageCount)
        setHasNextPage(result.hasNextPage)
        setError('')
      } catch (requestError) {
        if (!isCurrent || controller.signal.aborted) return
        const message = getApiErrorMessage(requestError)
        setError(message)
        onError?.(message, 'error')
      } finally {
        if (isCurrent) setLoadedRequestKey(requestKey)
      }
    }, debounceMs)

    return () => {
      isCurrent = false
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [
    currentPage,
    debounceMs,
    filtersKey,
    onError,
    pageSize,
    retryCount,
    requestKey,
    url,
  ])

  const reload = useCallback(() => {
    setError('')
    setRetryCount(count => count + 1)
  }, [setError, setRetryCount])

  return {
    records,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading: loadedRequestKey !== requestKey,
    error: loadedRequestKey === requestKey ? error : '',
    reload,
  }
}
