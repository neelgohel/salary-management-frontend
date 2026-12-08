import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  setCurrentEmployee as setCurrentEmployeeAction,
  fetchCurrentEmployee,
  signIn,
  signOut,
} from '../store/authSlice.js'

export function useAuth() {
  const dispatch = useDispatch()
  const currentEmployee = useSelector(
    state => state.auth.currentEmployee,
  )
  const isAuthenticated = useSelector(
    state => state.auth.isAuthenticated,
  )
  const currentEmployeeStatus = useSelector(
    state => state.auth.currentEmployeeStatus,
  )

  const login = useCallback(
    credentials => dispatch(signIn(credentials)).unwrap(),
    [dispatch],
  )
  const logout = useCallback(
    () => dispatch(signOut()).unwrap(),
    [dispatch],
  )
  const setCurrentEmployee = useCallback(
    employee => dispatch(setCurrentEmployeeAction(employee)),
    [dispatch],
  )
  const reloadCurrentEmployee = useCallback(
    () => dispatch(fetchCurrentEmployee()).unwrap(),
    [dispatch],
  )

  return {
    currentEmployee,
    currentEmployeeStatus,
    isAuthenticated,
    login,
    logout,
    reloadCurrentEmployee,
    setCurrentEmployee,
  }
}
