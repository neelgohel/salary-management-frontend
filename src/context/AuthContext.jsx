import { useCallback, useMemo, useState } from 'react'
import Api from 'Services/api.js'
import Routes from 'Services/routes.js'
import {
  getAccessToken,
  saveAccessToken,
  clearAccessToken,
} from 'Services/authToken.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(getAccessToken)

  const login = useCallback(async (credentials) => {
    const response = await Api.post_with_headers(Routes.employeeSignIn, {employee: {...credentials}})
    const token = response.headers.authorization

    if (!token) {
      throw new Error('The sign-in response did not include an Authorization token.')
    }

    saveAccessToken(token)
    setAccessToken(token)
  }, [])

  const logout = useCallback(async () => {
    try {
      await Api.delete(Routes.employeeSignOut)
    } finally {
      clearAccessToken()
      setAccessToken(null)
    }
  }, [])

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(accessToken), login, logout }),
    [accessToken, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
