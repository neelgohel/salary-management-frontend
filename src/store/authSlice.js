import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from 'Services/authToken.js'

export const signIn = createAsyncThunk(
  'auth/signIn',
  async credentials => {
    const response = await Api.post_with_headers(
      Routes.employeeSignIn,
      { employee: { ...credentials } },
    )

    const token = response.headers.authorization

    if (!token) {
      throw new Error(
        'The sign-in response did not include an Authorization token.',
      )
    }

    saveAccessToken(token)
    return response.data
  },
)

export const fetchCurrentEmployee = createAsyncThunk(
  'auth/fetchCurrentEmployee',
  async () => Api.get(Routes.employeeCurrent),
  {
    condition: (_, { getState }) => {
      const { auth } = getState()
      return auth.isAuthenticated && auth.currentEmployeeStatus !== 'loading'
    },
  },
)

export const signOut = createAsyncThunk(
  'auth/signOut',
  async () => {
    try {
      await Api.delete(Routes.employeeSignOut)
    } finally {
      clearAccessToken()
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    currentEmployee: null,
    isAuthenticated: Boolean(getAccessToken()),
    currentEmployeeStatus: 'idle',
  },
  reducers: {
    setCurrentEmployee(state, action) {
      state.currentEmployee = action.payload
      state.currentEmployeeStatus =
        action.payload == null ? 'idle' : 'succeeded'
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCurrentEmployee.pending, state => {
        state.currentEmployeeStatus = 'loading'
      })
      .addCase(fetchCurrentEmployee.fulfilled, (state, action) => {
        if (!state.isAuthenticated) return
        state.currentEmployee = action.payload
        state.currentEmployeeStatus = 'succeeded'
      })
      .addCase(fetchCurrentEmployee.rejected, state => {
        state.currentEmployeeStatus = 'failed'
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.currentEmployee = action.payload
        state.isAuthenticated = true
        state.currentEmployeeStatus = 'succeeded'
      })
      .addCase(signOut.fulfilled, state => {
        state.currentEmployee = null
        state.isAuthenticated = false
        state.currentEmployeeStatus = 'idle'
      })
      .addCase(signOut.rejected, state => {
        state.currentEmployee = null
        state.isAuthenticated = false
        state.currentEmployeeStatus = 'idle'
      })
  },
})

export const { setCurrentEmployee } = authSlice.actions
export const selectCurrentEmployee = state => state.auth.currentEmployee
export const selectIsAuthenticated = state => state.auth.isAuthenticated

export default authSlice.reducer
