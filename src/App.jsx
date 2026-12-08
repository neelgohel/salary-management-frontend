import { useEffect } from 'react'
import {
  FluentProvider,
  Toaster,
  webLightTheme,
} from '@fluentui/react-components'
import { Provider, useDispatch } from 'react-redux'
import { RouterProvider } from 'react-router'
import { fetchCurrentEmployee } from './store/authSlice.js'
import { getAccessToken } from './services/authToken.js'
import './App.css'
import { router } from './routes.jsx'
import {
  APP_TOASTER_ID,
  useToastService,
} from './services/ToastService.jsx'
import { store } from './store/store.js'

function AuthBootstrap() {
  const dispatch = useDispatch()
  const { showToast } = useToastService()

  useEffect(() => {
    if (!getAccessToken()) return

    dispatch(fetchCurrentEmployee())
      .unwrap()
      .catch(error => {
        if (error?.name !== 'ConditionError') {
          showToast(
            error?.message || 'Unable to load the current employee.',
            'error',
          )
        }
      })
  }, [dispatch, showToast])

  return null
}

function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <Provider store={store}>
        <Toaster
          toasterId={APP_TOASTER_ID}
          position="top-end"
          timeout={3000}
        />
        <AuthBootstrap />
        <RouterProvider router={router} />
      </Provider>
    </FluentProvider>
  )
}

export default App
